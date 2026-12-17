import express from "express"
import { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment } from "./department.controller.ts"; 
import { createDepartmentSchema, updateDepartmentSchema } from "./department.validation.ts";
import protect from "../../middleware/auth.middleware.ts";
import authorize from "../../middleware/role.middleware.ts";
import validate from "../../middleware/validate.middleware.ts";

const departmentRoutes = express.Router();

departmentRoutes.use(protect);
departmentRoutes.get("/", getAllDepartments);
departmentRoutes.get("/:id", getDepartmentById);

departmentRoutes.use(authorize("ADMIN", "HR"));
departmentRoutes.post("/", validate(createDepartmentSchema), createDepartment);
departmentRoutes.put("/:id", validate(updateDepartmentSchema), updateDepartment);
departmentRoutes.delete("/:id", deleteDepartment);

export default departmentRoutes;