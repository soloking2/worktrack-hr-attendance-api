import { Router } from "express";
import * as reportController from "./report.controller.ts";
import protect from "../../middleware/auth.middleware.ts";

const reportRoutes = Router();

reportRoutes.use(protect);

reportRoutes.get("/daily", reportController.getDailyReport);
reportRoutes.get("/monthly", reportController.getMonthlyReport);
reportRoutes.get(
  "/department/:departmentId",
  reportController.getDepartmentReport,
);

export default reportRoutes;
