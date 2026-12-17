import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";
import AppError from "../utils/AppError.ts";

const validate = (schema: z.ZodType) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const error = result.error.issues.map((e) => {
        return `${e.path} - ${e.message}`;
      });
      return next(new AppError(error.join(", "), 400));
    }

    req.body = result.data;

    next()
  };
};

export default validate;
