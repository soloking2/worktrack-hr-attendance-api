import { Express } from "express";
import type { JwtPayload } from "jsonwebtoken";
import type { User } from "../generated/prisma/client.ts";

declare global {
  namespace Express {
    interface Request {
      user?:
        | {
            id: string;
            name: string;
            email: string;
            role: Role;
          }
        | JwtPayload;
    }
  }
}

export {}; // This ensures the file is treated as a module
