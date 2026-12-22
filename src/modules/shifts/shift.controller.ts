import type { Request, Response } from "express";
import asyncHandler from "../../utils/asyncHandler.ts";
import { ShiftService } from "./shift.service.ts";

const shiftService = new ShiftService();

export const getAllShifts = asyncHandler(
  async (req: Request, res: Response) => {
    const shifts = await shiftService.getAllShifts(req.query);
    res.status(200).json({
      success: true,
      message: "Shifts retrieved successfully",
      data: shifts,
    });
  },
);
export const getById = asyncHandler(async (req: Request, res: Response) => {
  const shift = await shiftService.getShiftById(req.params.id as string);
  res.status(200).json({
    success: true,
    message: "Shift retrieved successfully",
    data: shift,
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const shift = await shiftService.create(req.body, req.user!.id);
  res.status(201).json({
    success: true,
    message: "Shift created successfully",
    data: shift,
  });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const shift = await shiftService.update(
    req.params.id as string,
    req.body,
    req.user!.id,
  );
  res.status(200).json({
    success: true,
    message: "Shift updated successfully",
    data: shift,
  });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await shiftService.delete(req.params.id as string, req.user!.id);
  res.status(204).json({
    success: true,
    message: "Shift deleted successfully",
  });
});

export const assignShift = asyncHandler(async (req: Request, res: Response) => {
  const assignment = await shiftService.assignShiftToEmployee(
    req.params.employeeId as string,
    req.body,
    req.user!.id,
  );
  res.status(200).json({
    success: true,
    message: "Shift assigned successfully",
    data: assignment,
  });
});
