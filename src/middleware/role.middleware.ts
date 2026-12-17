import type { NextFunction, Request, Response } from "express"
import AppError from "../utils/AppError.ts"
import type { Role } from "../generated/prisma/client.ts"

const authorize = (...roles: Role[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if(!req.user) {
            return next(new AppError("Authentication required", 401));
        }
        
        if(!roles.includes(req.user.role)) {
            return next(new AppError("You do not have permission to perform this action", 401));

        }

        next();
    }
}

export default authorize;