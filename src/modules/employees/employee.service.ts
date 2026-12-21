import fs from "node:fs";
import csvParser from "csv-parser";

import { prisma } from "../../config/prisma.ts";
import type { EmployeeWhereInput } from "../../generated/prisma/models.ts";
import AppError from "../../utils/AppError.ts";
import { createAuditLog } from "../../utils/auditLog.ts";
import { pagination } from "../../utils/pagination.ts";
import type {
  IEmployeeQuery,
  ImportEmployee,
  IUpdateEmployee,
} from "./employee.ts";
import type { CreateEmployeeSchema } from "./employee.validation.ts";
import logger from "../../config/logger.ts";

export class EmployeeService {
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
    const rows: unknown[] = [];

    //Read all rows from CSV
    await new Promise<void>((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csvParser())
        .on("data", (row) => rows.push(row))
        .on("end", resolve)
        .on("error", reject);
    });

    const errors: { row: number; message: string }[] = [];
    let successRows = 0;

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i] as ImportEmployee;
      const rowNum = i + 2; //+ 2 for header + 0-index
      try {
        //Validate required fields
        if (!row.employeeCode) throw new Error("employeeCode is required");
        if (!row.firstName) throw new Error("firstName is required");
        if (!row.lastName) throw new Error("lastName is required");
        if (!row.departmentName) throw new Error("departmentName is required");
        if (!row.hireDate) throw new Error("hireDate is required");

        //Check if department exists
        const department = await prisma.department.findUnique({
          where: { name: row.departmentName },
        });

        if (!department)
          throw new Error(`Department "${row.departmentName}" not found`);

        //Check dupliet employee code
        const existing = await prisma.employee.findUnique({
          where: { employeeCode: row.employeeCode },
        });
        if (existing)
          throw new Error(`Employee code "${row.employeeCode}" already exits`);

        await prisma.employee.create({
          data: {
            employeeCode: row.employeeCode,
            firstName: row.firstName,
            lastName: row.lastName,
            email: row.email || null,
            phone: row.phone || null,
            departmentId: department.id,
            jobTitle: row.jobTitle || null,
            hireDate: new Date(row.hireDate),
          },
        });
        successRows++;
      } catch (error: any) {
        errors.push({ row: rowNum, message: error.message });
      }
    }

    //Save upload record
    const uploadRecord = await prisma.uploadFile.create({
      data: {
        fileName: filePath.split(/[/\\]/).pop()!,
        originalName: filePath.split(/[/\\]/).pop()!,
        type: "EMPLOYEE_IMPORT",
        uploadedById: userId,
        totalRows: rows.length,
        successRows,
        failedRows: errors.length,
      },
    });

    logger.info(
      { totalRows: rows.length, successRows, failedRows: errors.length },
      "CSV import completed",
    );

    await createAuditLog({
      userId,
      action: "CSV_IMPORT",
      entity: "EMPLOYEE",
      entityId: uploadRecord.id,
      details: JSON.stringify({
        totalRows: rows.length,
        successRows,
        failedRows: errors.length,
      }),
    });

    return {
      totalRows: rows.length,
      successRows,
      failedRows: errors.length,
      errors,
    };
  }

  getTemplateCsvContent() {
    return "employeeCode,firstName,lastName,email,phone,departmentName,jobTitle,hireDate\nEMP100,John,Doe,john@example.com,+2347032427785,Engineering,Developer,2026-01-26";
  }
}
