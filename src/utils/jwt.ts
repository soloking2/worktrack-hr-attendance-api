import jwt from "jsonwebtoken";
import { env } from "../config/env.ts";
import type { Role } from "../generated/prisma/enums.ts";
import AppError from "./AppError.ts";

export interface TokenPayload {
  id: string;
  email: string;
  role: Role;
}

const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  } as jwt.SignOptions);
};

const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
  } catch (error) {
     if (error instanceof jwt.TokenExpiredError) {
      throw new AppError("Token expired", 401);
    }
    if (error instanceof jwt.JsonWebTokenError) {
    throw new AppError("Invalid token", 401);
    }
   
  }
};

export { generateToken, verifyToken };
