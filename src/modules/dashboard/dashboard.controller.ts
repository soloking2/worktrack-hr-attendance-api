import { DashboardService } from "./dashboard.service.ts";
import asyncHandler from "../../utils/asyncHandler.ts";
import type { Request, Response } from "express";

const dashboardService = new DashboardService();

export const getSummary = asyncHandler(async (req: Request, res: Response) => {
  const summary = await dashboardService.getSummary();
  res.json({
    success: true,
    message: "Dashboard summary retrieved",
    data: summary,
  });
});
export const getToday = asyncHandler(async (req: Request, res: Response) => {
  const today = await dashboardService.getToday();
  res.json({
    success: true,
    message: "Today's dashboard retrieved",
    data: today,
  });
});
export const getWeekly = asyncHandler(async (req: Request, res: Response) => {
  const weekly = await dashboardService.getWeekly();
  res.json({
    success: true,
    message: "Weekly dashboard retrieved",
    data: weekly,
  });
});
