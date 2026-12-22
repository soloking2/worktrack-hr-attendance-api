import dayjs from "dayjs";
import { prisma } from "../../config/prisma.ts";
import AppError from "../../utils/AppError.ts";
import type { ICheckInOrCheckOut, IManualEditSchema } from "./attendance.ts";
import type {
  AttendanceSource,
  AttendanceStatus,
} from "../../generated/prisma/enums.ts";
import {
  calculateLateMinutes,
  calculateOvertimeMinutes,
  calculateWorkingMinutes,
  getAttendanceStatus,
  parseTimeToDate,
} from "../../utils/dateTime.ts";
import logger from "../../config/logger.ts";
import { createAuditLog } from "../../utils/auditLog.ts";

export class AttendanceService {
  async checkIn(data: ICheckInOrCheckOut, userId: string) {
    const employee = await prisma.employee.findUnique({
      where: {
        id: data.employeeId,
      },
    });
    if (!employee) throw new AppError("Employee not found", 404);
    if (employee.status !== "ACTIVE")
      throw new AppError("Employee is not active", 400);

    const now = data.timestamp ? new Date(data.timestamp) : new Date();
    //The should start from 00:00 today
    const today = dayjs(now).startOf("day").toDate();

    //check for existing check-in without check-out
    const existingRecord = await prisma.attendanceRecord.findUnique({
      where: {
        employeeId_date: { employeeId: data.employeeId, date: today },
      },
    });

    if (existingRecord?.checkIn && !existingRecord.checkOut) {
      throw new AppError(
        "Employee already checked in. Please check out first",
        400,
      );
    }

    //Create attendance log
    await prisma.attendanceLog.create({
      data: {
        employeeId: data.employeeId,
        timeStamp: now,
        type: "CHECK_IN",
        source: (data.source as AttendanceSource) || "MANUAL",
        createdById: userId || null,
      },
    });

    //Get employee's active shift
    const activeShift = await prisma.employeeShift.findFirst({
      where: {
        employeeId: data.employeeId,
        isActive: true,
      },
      include: {
        shift: true,
      },
    });

    if (!activeShift)
      throw new AppError("Employee does not have active shift", 404);

    //Calculate late minutes if shift exists
    let lateMinutes = 0;
    let status: AttendanceStatus = "PRESENT";

    const shiftStart = parseTimeToDate(today, activeShift.shift.startTime);
    lateMinutes = calculateLateMinutes(
      now,
      shiftStart,
      activeShift.shift.graceMinutes,
    );
    if (lateMinutes > 0) status = "LATE";

    //create or update attendance record
    const record = await prisma.attendanceRecord.upsert({
      where: {
        employeeId_date: { employeeId: data.employeeId, date: today },
      },
      update: {
        checkIn: now,
        status,
        lateMinutes,
        shiftId: activeShift.shiftId || null,
      },
      create: {
        employeeId: data.employeeId,
        date: today,
        checkIn: now,
        status,
        lateMinutes,
        shiftId: activeShift.shiftId || null,
      },
      include: { employee: true },
    });

    return record;
  }

  async checkOut(data: ICheckInOrCheckOut, userId: string) {
    const employee = await prisma.employee.findUnique({
      where: {
        id: data.employeeId,
      },
    });
    if (!employee) throw new AppError("Employee not found", 404);
    if (employee.status !== "ACTIVE")
      throw new AppError("Employee is not active", 400);

    const now = data.timestamp ? new Date(data.timestamp) : new Date();
    const today = dayjs(now).startOf("day").toDate();

    //Find today's record
    const record = await prisma.attendanceRecord.findUnique({
      where: {
        employeeId_date: { employeeId: data.employeeId, date: today },
      },
    });

    if (!record?.checkIn) {
      throw new AppError("No check in found for today", 404);
    }

    if (record?.checkOut) {
      throw new AppError("Employee already checked out", 400);
    }

    //Create attendance log
    await prisma.attendanceLog.create({
      data: {
        employeeId: data.employeeId,
        timeStamp: now,
        type: "CHECK_OUT",
        source: (data.source as AttendanceSource) || "MANUAL",
        createdById: userId || null,
      },
    });

    //Calculate working minutes and overtime
    const workingMinutes = calculateWorkingMinutes(record.checkIn, now);

    //Get shift info for overtime calculation
    const activeShift = await prisma.employeeShift.findFirst({
      where: {
        employeeId: data.employeeId,
        isActive: true,
      },
      include: {
        shift: true,
      },
    });
    if (!activeShift)
      throw new AppError("Employee does not have active shift", 404);

    let overtimeMinutes = 0;
    let earlyLeaveMinutes = 0;
    let status = record.status;

    const expectedMinutes = activeShift.shift.expectedHour * 60;
    overtimeMinutes = calculateOvertimeMinutes(
      workingMinutes,
      activeShift.shift.expectedHour,
    );

    if (workingMinutes < expectedMinutes) {
      earlyLeaveMinutes = expectedMinutes - workingMinutes;
    }

    status = getAttendanceStatus(
      record.lateMinutes,
      workingMinutes,
      activeShift.shift.expectedHour,
    );

    const updated = await prisma.attendanceRecord.update({
      where: { id: data.employeeId },
      data: {
        checkOut: now,
        workingMinutes,
        overtimeMinutes,
        earlyLeaveMinutes,
        status,
        processedAt: new Date(),
      },
      include: { employee: true },
    });

    return updated;
  }

  async getDailyAttendance(date: string) {
    const targetDate = dayjs(date).startOf("day").toDate();

    return prisma.attendanceRecord.findMany({
      where: { date: targetDate },
      include: {
        employee: { include: { department: { select: { name: true } } } },
        shift: { select: { name: true, startTime: true, endTime: true } },
      },
      orderBy: {
        employee: { firstName: "asc" },
      },
    });
  }

  async getEmployeeAttendance(
    employeeId: string,
    fromDate: string,
    toDate: string,
  ) {
    return await prisma.attendanceRecord.findMany({
      where: {
        employeeId,
        date: {
          gte: dayjs(fromDate).startOf("day").toDate(),
          lte: dayjs(toDate).endOf("day").toDate(),
        },
      },
      include: {
        shift: { select: { name: true } },
      },
      orderBy: { date: "asc" },
    });
  }

  async processDay(date: string) {
    const targetDate = dayjs(date).startOf("day").toDate();

    //Get all active employees
    const activeEmployees = await prisma.employee.findMany({
      where: {
        status: "ACTIVE",
      },
      include: {
        employeeShifts: { where: { isActive: true }, include: { shift: true } },
      },
    });

    let processed = 0;
    let absentMarked = 0;
    for (const employee of activeEmployees) {
      const existingRecord = await prisma.attendanceRecord.findUnique({
        where: {
          employeeId_date: { employeeId: employee.id, date: targetDate },
        },
      });

      if (!existingRecord) {
        await prisma.attendanceRecord.create({
          data: {
            employeeId: employee.id,
            date: targetDate,
            status: "ABSENT",
            shiftId: employee.employeeShifts.at(0)?.shiftId || null,
            processedAt: new Date(),
          },
        });
        absentMarked++;
      }
      processed++;
    }

    logger.info(
      { date, processed, absentMarked },
      "Daily attendance processed",
    );
    return {
      date,
      totalEmployees: activeEmployees.length,
      processed,
      absentMarked,
    };
  }

  async manualEdit(recordId: string, data: IManualEditSchema, userId: string) {
    const record = await prisma.attendanceRecord.findUnique({
      where: {
        id: recordId,
      },
    });

    if (!record) throw new AppError("Attendance record not found", 404);

    const updateData: IManualEditSchema = {};
    if (data.checkIn) updateData.checkIn = new Date(data.checkIn);
    if (data.checkOut) updateData.checkOut = new Date(data.checkOut);
    if (data.status) updateData.status = data.status;
    if (data.notes !== undefined) updateData.notes = data.notes;

    //Recalculate working minutes if both check-in and check-out exist
    const checkIn = updateData.checkIn || record.checkIn;
    const checkOut = updateData.checkOut || record.checkOut;
    if (checkIn && checkOut) {
      updateData.workingMinutes = calculateWorkingMinutes(
        checkIn as Date,
        checkOut as Date,
      );
    }

    const updated = await prisma.attendanceRecord.update({
      where: { id: recordId },
      data: updateData,
      include: { employee: true },
    });

    await createAuditLog({
      userId,
      action: "MANUAL_EDIT",
      entity: "ATTENDANCE_RECORD",
      entityId: recordId,
      details: JSON.stringify(data),
    });

    return updated;
  }
}
