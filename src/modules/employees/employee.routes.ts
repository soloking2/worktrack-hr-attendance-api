import {Router} from "express";
import * as employeeController from "./employee.controller.ts";
import validate from "../../middleware/validate.middleware.ts";
import { createEmployeeSchema, updateEmployeeSchema } from "./employee.validation.ts";
import protect from "../../middleware/auth.middleware.ts";
import authorize from "../../middleware/role.middleware.ts";
import { upload } from "../../utils/upload.ts";

const employeeRoutes = Router();

employeeRoutes.use(protect)
employeeRoutes.get("/", employeeController.getAll);
employeeRoutes.get("/template-csv", employeeController.templateCsv);
employeeRoutes.get("/:id", employeeController.getById);

employeeRoutes.use(authorize("ADMIN", "HR"));
employeeRoutes.post("/", validate(createEmployeeSchema), employeeController.create)
employeeRoutes.post("/impport-csv", upload.single("file"), employeeController.importCsv)
employeeRoutes.patch("/:id", validate(updateEmployeeSchema), employeeController.update)
employeeRoutes.delete("/:id", employeeController.remove);

export default employeeRoutes;