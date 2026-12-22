import { prisma } from "../../config/prisma.ts";
import type {
  ShiftCreateInput,
  ShiftUpdateInput,
} from "../../generated/prisma/models.ts";
import AppError from "../../utils/AppError.ts";
import { createAuditLog } from "../../utils/auditLog.ts";
import { pagination } from "../../utils/pagination.ts";
import type { AssignShiftScheme } from "./shift.validation.ts";

export class ShiftService {
  async getAllShifts(query: { page?: string; pageSize?: string }) {
    const { skip, page, pageSize } = pagination(query.page, query.pageSize);
    const [shifts, total] = await Promise.all([
      prisma.shift.findMany({
        skip,
        take: pageSize,
        orderBy: { name: "desc" },
        include: {
          _count: {
            select: {
              employeeShifts: true,
            },
          },
        },
      }),
      prisma.shift.count(),
    ]);

    return {
      shifts,
      page,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async getShiftById(id: string) {
    const shift = await prisma.shift.findUnique({
      where: { id },
      include: {
        employeeShifts: {
          include: {
            employee: {
              include: {
                department: true,
              },
            },
          },
        },
      },
    });
    if (!shift) throw new AppError("Shift not found", 404);

    return shift;
  }

  async create(data: ShiftCreateInput, userId: string) {
    const existing = await prisma.shift.findFirst({
      where: {
        name: data.name,
      },
    });

    if (existing) throw new AppError("Shift is duplicated", 409);
    const shift = await prisma.shift.create({ data });
    await createAuditLog({
      userId,
      action: "CREATE",
      entity: "SHIFT",
      entityId: shift.id,
      details: JSON.stringify(shift),
    });
    return shift;
  }

  async update(id: string, data: ShiftUpdateInput, userId: string) {
    await this.getShiftById(id);
    const shift = await prisma.shift.update({
      where: { id },
      data,
    });
    await createAuditLog({
      userId,
      action: "UPDATE",
      entity: "SHIFT",
      entityId: shift.id,
      details: JSON.stringify(shift),
    });
    return shift;
  }

  async delete(id: string, userId: string) {
    const existing = await prisma.shift.findUnique({
      where: { id },
    });
    if (!existing) throw new AppError("Shift not found", 404);

    const assignedCount = await prisma.employeeShift.count({
      where: { shiftId: id },
    });
    if (assignedCount > 0) {
      throw new AppError("Cannot delete shift with assigned employees", 400);
    }

    await prisma.shift.delete({ where: { id } });
    await createAuditLog({
      userId,
      action: "DELETE",
      entity: "SHIFT",
      entityId: id,
      details: JSON.stringify(existing),
    });
  }

  async assignShiftToEmployee(
    employeeId: string,
    data: AssignShiftScheme,
    userId: string,
  ) {
    const shift = await prisma.shift.findUnique({
      where: { id: data.shiftId },
    });
    if (!shift) throw new AppError("Shift not found", 404);
    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
    });
    if (!employee) throw new AppError("Employee not found", 404);

    if (employee.status === "INACTIVE")
      throw new AppError("Cannot assign shift to inactive employee", 400);

    await prisma.employeeShift.updateMany({
      where: { employeeId, isActive: true },
      data: {
        isActive: false,
        endDate: new Date(),
      },
    });

    const assignment = await prisma.employeeShift.create({
      data: {
        employeeId,
        shiftId: data.shiftId,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        isActive: true,
      },
      include: { shift: true, employee: true },
    });

    await createAuditLog({
      userId,
      action: "ASSIGN_SHIFT",
      entity: "EMPLOYEE_SHIFT",
      entityId: data.shiftId,
      details: JSON.stringify({ employeeId, shiftId: data.shiftId }),
    });
    return assignment;
  }
}
