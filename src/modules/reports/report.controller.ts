import { ReportService } from "./report.service.ts";
import asyncHandler from "../../utils/asyncHandler.ts";
import type { Request, Response } from "express";

const reportService = new ReportService();

export const getDailyReport = asyncHandler(async(req: Request, res: Response) => {
    const report = await reportService.getDailyReport(req.query.date as string);
    res.json({
        succes: true,
        message: "Daily report retrieved",
        data: report
    })
})
export const getMonthlyReport = asyncHandler(async(req: Request, res: Response) => {
    const report = await reportService.getMonthlyReport(req.query.month as string);
    res.json({
        succes: true,
        message: "Monthly report retrieved",
        data: report
    })
})
export const getDepartmentReport = asyncHandler(async(req: Request, res: Response) => {
    const departmentId = req.params.departmentId as string;
    const fromDate = req.query.fromDate as string;
    const toDate = req.query.toDate as string;
    const report = await reportService.getDepartmentReport(departmentId, fromDate, toDate);
    res.json({
        succes: true,
        message: "Department report retrieved",
        data: report
    })
})