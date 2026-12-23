import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma.ts";
import AppError from "../utils/AppError.ts";
import { verifyToken, type TokenPayload } from "../utils/jwt.ts";

const protect = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authorization = req.headers.authorization;
    if (!authorization?.startsWith("Bearer")) {
      throw next(new AppError("You are not authenticated", 401));
    }
    const token = authorization.split(" ")[1];
    //Decode token
    const decoded = verifyToken(token as string) as TokenPayload;

    //Find user in the database
    const user = await prisma.user.findUnique({
      where: {
        id: decoded.id,
      },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    req.user = user;
    next();
  } catch (error: any) {
    next(error);
  }
};

export default protect;
