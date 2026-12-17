import { prisma } from "../../config/prisma.ts";
import type { EmployeeWhereInput } from "../../generated/prisma/models.ts";
import AppError from "../../utils/AppError.ts";
import { createAuditLog } from "../../utils/auditLog.ts";
import { pagination } from "../../utils/pagination.ts";
import type { IEmployeeQuery, IUpdateEmployee } from "./employee.ts";
import type { CreateEmployeeSchema } from "./employee.validation.ts";

class EmployeeService {
  async getAllEmployees(query: IEmployeeQuery) {
    const where: EmployeeWhereInput = {};
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.status) where.status = query.status;

    const { skip, page, pageSize } = pagination(query.page, query.pageSize);
    const [employees, total] = await Promise.all([
      prisma.employee.findMany({
        where,
        skip,
        take: pageSize,
        include: { department: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.employee.count(),
    ]);

    return {
      employees,
      page,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async getById(id: string) {
    const employee = await prisma.employee.findUnique({
      where: {
        id,
      },
      include: {
        department: true,
        employeeShifts: { where: { isActive: true }, include: { shift: true } },
      },
    });

    if (!employee) throw new AppError("Employee not found", 404);

    return employee;
  }

  async create(data: CreateEmployeeSchema, userId: string) {
    const employee = await prisma.employee.create({
      data: {
        employeeCode: data.employeeCode,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || null,
        phone: data.phone || null,
        departmentId: data.departmentId,
        jobTitle: data.jobTitle || null,
        hireDate: new Date(data.hireDate),
      },
    });

    await createAuditLog({
      userId,
      action: "CREATE",
      entity: "EMPLOYEE",
      entityId: employee.id,
      details: JSON.stringify({ employeeCode: data.employeeCode }),
    });
    return employee;
  }

  async update(id: string, data: IUpdateEmployee, userId: string) {
    await this.getById(id);
    const employee = await prisma.employee.update({
      where: { id },
      data: {
        employeeCode: data?.employeeCode as string,
        firstName: data.firstName as string,
        lastName: data.lastName as string,
        email: data?.email || null,
        phone: data.phone || null,
        departmentId: data.departmentId as string,
        jobTitle: data.jobTitle || null,
      },
    });

    await createAuditLog({
      userId,
      action: "UPDATE",
      entity: "EMPLOYEE",
      entityId: employee.id,
      details: JSON.stringify(data),
    });
  }

  async delete(id: string, userId: string) {
    await this.getById(id);
    const employee = await prisma.employee.update({
      where: { id },
      data: {
        status: "INACTIVE",
      },
    });
    await createAuditLog({
      userId,
      action: "DEACTIVATE",
      entity: "EMPLOYEE",
      entityId: employee.id,
    });
  }

  async importCSV(filePath: string, userId: string) {
    
  }
}
