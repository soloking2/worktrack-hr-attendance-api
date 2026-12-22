import * as z from "zod";

export const createShiftSchema = z.object({
    name: z.string().min(1, "Name is required"),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, {error: "Start time must be in HH:mm format"}),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, {error: "End time must be in HH:mm format"}),
    graceMinutes: z.number().min(0, "Grace minutes must be a positive number").default(15),
    expectedHours: z.number().min(0, "Break duration must be a positive number").default(8),
    overtimeAfterMinutes: z.number().min(0, "Overtime after minutes must be a positive number").default(400),
    isNightShift: z.boolean().default(false)
});

export const updateShiftSchema = z.object({
    name: z.string().min(1, "Name is required").optional(),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, {error: "Start time must be in HH:mm format"}).optional(),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, {error: "End time must be in HH:mm format"}).optional(),
    graceMinutes: z.number().min(0, "Grace minutes must be a positive number").optional(),
    expectedHours: z.number().min(0, "Break duration must be a positive number").optional(),
    overtimeAfterMinutes: z.number().min(0, "Overtime after minutes must be a positive number").optional(),
    isNightShift: z.boolean().optional()
});

export const assignShiftSchema = z.object({
    shiftId: z.uuid({error: "Shift ID must be a valid UUID"}),
    startDate: z.string().min(1, "Start date is required").regex(/^\d{4}-\d{2}-\d{2}$/, {error: "Start date must be in YYYY-MM-DD format"}),
    endDate: z.string().min(1, "End date is required").regex(/^\d{4}-\d{2}-\d{2}$/, {error: "Start date must be in YYYY-MM-DD format"})
})

export type AssignShiftScheme = z.infer<typeof assignShiftSchema>;