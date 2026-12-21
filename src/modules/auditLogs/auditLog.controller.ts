import type { Request, Response } from "express";
import asyncHandler from "../../utils/asyncHandler.ts";
import { AuditLogService } from "./auditLog.service.ts";

const auditLogService = new AuditLogService()

export const getAll = asyncHandler(async(req: Request, res: Response) => {
    const logs = await auditLogService.getAll(req.query);
    res.json({
        success: true,
        message: "Audit logs retrieved successfully",
        data: logs
    })
})