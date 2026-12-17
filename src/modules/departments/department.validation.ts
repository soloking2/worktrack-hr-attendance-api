import {z} from "zod";

export const createDepartmentSchema = z.object({
    name: z.string().min(1, "Department name is required"),
    description: z.string().nullable()
});

export const updateDepartmentSchema = createDepartmentSchema.partial();

export type CreateDepartmentSchema = z.infer<typeof createDepartmentSchema>
export type UpdateDepartmentSchema = z.infer<typeof updateDepartmentSchema>