import express, { type Request, type Response } from "express";
import helmet from "helmet";
import cors from "cors";
import swaggerUI from "swagger-ui-express";

import { env } from "./config/env.ts";
import errorMiddleware from "./middleware/error.middleware.ts";
import notFoundMiddleware from "./middleware/notFound.middleware.ts";
import swaggerSpecs from "./config/swagger.ts";
import authRoutes from "./modules/auth/auth.routes.ts";
import departmentRoutes from "./modules/departments/department.routes.ts";
import employeeRoutes from "./modules/employees/employee.routes.ts";
import auditRoutes from "./modules/auditLogs/auditLog.routes.ts";
import shiftRoutes from "./modules/shifts/shift.routes.ts";
import attendanceRoutes from "./modules/attendance/attendance.routes.ts";
import reportRoutes from "./modules/reports/report.routes.ts";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.ts";

const app = express();

//Middleware
app.use(cors({
    origin: [env.FRONTEND_URL, env.ANGULAR_URL],
    allowedHeaders: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    credentials: true,
  }),
);
app.use(helmet());
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true }));
  

//Routes definition
app.use("/health", (req: Request, res: Response) => {
  res.status(200).json({ status: "Ok" });
});

app.use(
  "/api/docs",
  swaggerUI.serve,
  swaggerUI.setup(swaggerSpecs, {
    explorer: true,
    customSiteTitle: "Worktrack API Docs",
  }),
);
app.use("/api/auth", authRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/audit-logs", auditRoutes);
app.use("/api/shifts", shiftRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/dashboard", dashboardRoutes)

//Error middlewares
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
