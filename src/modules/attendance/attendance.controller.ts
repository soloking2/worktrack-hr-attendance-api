import { AttendanceService } from "./attendance.service.ts";
import asyncHandler from "../../utils/asyncHandler.ts";
import type { Request, Response } from "express";

const attendanceService = new AttendanceService();

export const checkIn = asyncHandler(async (req: Request, res: Response) => {
  const record = await attendanceService.checkIn(req.body, req.user!.id);
  res.status(201).json({
    success: true,
    message: "Check in recorded",
    data: record,
  });
});
export const checkOut = asyncHandler(async (req: Request, res: Response) => {
  const record = await attendanceService.checkOut(req.body, req.user!.id);
  res.status(200).json({
    success: true,
    message: "Check out recorded",
    data: record,
  });
});
export const getDailyAttendance = asyncHandler(
  async (req: Request, res: Response) => {
    const records = await attendanceService.getDailyAttendance(
      req.query.date as string,
    );
    res.status(200).json({
      success: true,
      message: "Daily attendance retrieved",
      data: records,
    });
  },
);
export const getEmployeeAttendace = asyncHandler(
  async (req: Request, res: Response) => {
    const records = await attendanceService.getEmployeeAttendance(
      req.params.employeeId as string,
      req.query.fromDate as string,
      req.query.toDate as string,
    );
    res.status(200).json({
      success: true,
      message: "Employee attendance retrieved",
      data: records,
    });
  },
);
export const processDay = asyncHandler(async (req: Request, res: Response) => {
  const result = await attendanceService.processDay(req.body.date);
  res.status(200).json({
    success: true,
    message: "Day processed",
    data: result,
  });
});
export const manualEdit = asyncHandler(async (req: Request, res: Response) => {
  const record = await attendanceService.manualEdit(req.params.recordId as string, req.body, req.user!.id);
  res.status(200).json({
    success: true,
    message: "Attendance record updated",
    data: record,
  });
});
