import {z} from "zod";

export const createEmployeeSchema = z.object({
    employeeCode: z.string().min(1, "Employee code is required"),
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.email().optional().or(z.literal("")),
    phone: z.string().optional(),
    departmentId: z.uuid("Invalid department ID"),
    jobTitle: z.string().optional(),
    hireDate: z.string().min(1, "hire date is required")
})
export const updateEmployeeSchema = z.object({
    employeeCode: z.string().min(1).optional(),
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    email: z.email().optional().or(z.literal("")),
    phone: z.string().optional(),
    departmentId: z.uuid().optional(),
    jobTitle: z.string().optional(),
    status: z.enum(["ACTIVE", "INACTIVE"]).optional()
});

export type CreateEmployeeSchema = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeSchema = z.infer<typeof updateEmployeeSchema>;