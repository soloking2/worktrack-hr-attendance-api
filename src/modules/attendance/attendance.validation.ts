import { z } from "zod";

export const checkInSchema = z.object({
  employeeId: z.uuid("Invalid employee ID"),
  timestamp: z.string().optional(),
  source: z.enum(["MANUAL", "CSV", "SYSTEM"]).default("MANUAL"),
});
export const checkOutSchema = z.object({
  employeeId: z.uuid("Invalid employee ID"),
  timestamp: z.string().optional(),
  source: z.enum(["MANUAL", "CSV", "SYSTEM"]).default("MANUAL"),
});

export const processDaySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Use YYYY-MM-DD format" }),
});

export const manualEditSchema = z.object({
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  status: z
    .enum(["PRESENT", "ABSENT", "LATE", "HALF_DAY", "ON_LEAVE"])
    .optional(),
  notes: z.string().optional(),
});

