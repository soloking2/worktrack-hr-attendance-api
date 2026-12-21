import { Router } from "express";
import { getAll } from "./auditLog.controller.ts";
import protect from "../../middleware/auth.middleware.ts";
import authorize from "../../middleware/role.middleware.ts";

const auditRoutes = Router();

auditRoutes.get("/", protect, authorize("ADMIN", "HR"), getAll);

export default auditRoutes;
