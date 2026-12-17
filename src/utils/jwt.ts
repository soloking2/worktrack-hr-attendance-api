import jwt from "jsonwebtoken";
import { env } from "../config/env.ts";
import type { Role } from "../generated/prisma/enums.ts";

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

const verifyToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, env.JWT_SECRET) as TokenPayload;
  } catch (error) {
    throw new Error("Invalid Token");
  }
};

export { generateToken, verifyToken };
