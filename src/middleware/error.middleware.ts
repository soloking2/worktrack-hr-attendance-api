import type { NextFunction, Request, Response } from "express";
import { Prisma } from "../generated/prisma/client.ts";
import logger from "../config/logger.ts";
import AppError from "../utils/AppError.ts";

const errorMiddleware = (err: unknown, req: Request, res: Response, next: NextFunction) => {

    if(err instanceof AppError) {
       return res.status(err.statusCode).json({
        status: err.status,
        success: false,
        statusCode: err.statusCode,
        message: err.message
    })
    }

    if(err instanceof Prisma.PrismaClientKnownRequestError) {
        if(err.code === "P2002") {
            const errors = (err.meta?.target as string[]) || [];

            return res.status(409).json({
                success: false,
                status: "error",
                message: `Unique constraint failed on the fields: (${errors.join(', ')})`
            })
        }
    }
    const error = err as AppError || Prisma.PrismaClientKnownRequestError;
    logger.error({err: error, stack: error.stack}, error.message);
    return res.status(500).json({
        success: false,
        status: "error",
        message: "Internal server error"
    })
}

export default errorMiddleware;