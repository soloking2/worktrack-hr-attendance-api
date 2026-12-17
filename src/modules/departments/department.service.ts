import { prisma } from "../../config/prisma.ts";
import AppError from "../../utils/AppError.ts";
import { createAuditLog } from "../../utils/auditLog.ts";
import type { CreateDepartmentSchema } from "./department.validation.ts";

export class DepartmentService {
  async getAll() {
    return await prisma.department.findMany({
      include: { _count: { select: { employees: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async getById(id: string) {
    const department = await prisma.department.findUnique({
      where: {
        id,
      },
      include: { _count: { select: { employees: true } } },
    });

    if (!department) {
      throw new AppError("Department not found", 404);
    }

    return department;
  }

  async create(data: CreateDepartmentSchema, userId: string) {
    //Check for existing name
    const existing = await prisma.department.findUnique({
      where: {
        name: data.name,
      },
    });

    if (existing) {
      throw new AppError("Department with this name already exists", 400);
    }
    const department = await prisma.department.create({
      data: {
        name: data.name,
        description: data.description,
      },
    });

    await createAuditLog({
      userId,
      action: "CREATE",
      entity: "DEPARTMENT",
      entityId: department.id,
      details: JSON.stringify(department),
    });
    return department;
  }

  async update(
    id: string,
    data: { name: string; description: string },
    userId: string,
  ) {
    const existingDepartment = await prisma.department.findUnique({
      where: {
        id,
      },
    });

    if (!existingDepartment) {
      throw new AppError("Department not found", 404);
    }

    if (data.name && data.name !== existingDepartment.name) {
      const department = await prisma.department.findUnique({
        where: {
          name: data.name,
        },
      });

      if (department) {
        throw new AppError("Department with this name already exists", 400);
      }
    }

    const updatedDepartment = await prisma.department.update({
      where: {
        id,
      },
      data: {
        name: data.name,
        description: data.description,
      },
    });

    await createAuditLog({
      userId,
      action: "UPDATE",
      entity: "DEPARTMENT",
      entityId: updatedDepartment.id,
      details: JSON.stringify(updatedDepartment),
    });

    return updatedDepartment;
  }

  async delete(id: string, userId: string) {
    const department = await prisma.department.findUnique({
      where: {
        id,
      },
      include: { employees: true },
    });

    if (!department) throw new AppError("Department not found", 404);

    if (department.employees.length > 0)
      throw new AppError(
        "Cannot delete department with assigned employees",
        400,
      );
    await prisma.department.delete({
      where: { id },
    });
    await createAuditLog({
      userId,
      action: "DELETE",
      entity: "DEPARTMENT",
      entityId: department.id,
      details: JSON.stringify(department),
    });
  }
}
