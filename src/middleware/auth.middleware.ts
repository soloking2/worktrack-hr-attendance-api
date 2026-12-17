import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.ts";
import AppError from "../utils/AppError.ts";
import { verifyToken } from "../utils/jwt.ts";

const protect = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authorization = req.headers.authorization;
    if (!authorization?.startsWith("Bearer")) {
      throw next(new AppError("You are not authenticated", 401));
    }
    const token = authorization.split(" ")[1];
    //Decode token
    const decoded = verifyToken(token as string);

    //Find user in the database
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.id,
      }
    });

    if(!user) {
        throw new AppError("User not found", 404);
    }

    req.user = user;
    next();

  } catch (error) {
    if(error instanceof jwt.JsonWebTokenError) {
        return next(new AppError("Invalid token", 401))
    }
    if(error instanceof jwt.TokenExpiredError) {
        return next(new AppError("Token expired", 401))
    }

    next(error)
  }
};

export default protect;