import { Router } from "express";
import * as reportController from "./report.controller.ts";
import protect from "../../middleware/auth.middleware.ts";

const reportRoutes = Router();

/**
 * @swagger
 * tags:
 *   - name: Reports
 *     description: Attendance reports
 *
 * /api/reports/daily:
 *   get:
 *     summary: Retrieve the attendance report for a day
 *     description: Requires a valid JWT bearer token. Any authenticated user can view reports; no role-specific authorization is applied.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Date to report in YYYY-MM-DD format; defaults to today.
 *     responses:
 *       200:
 *         description: Daily report retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 succes:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     summary:
 *                       type: object
 *                       additionalProperties: true
 *                     records:
 *                       type: array
 *                       items:
 *                         type: object
 *                         additionalProperties: true
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Authenticated user not found
 *
 * /api/reports/monthly:
 *   get:
 *     summary: Retrieve the attendance report for a month
 *     description: Requires a valid JWT bearer token. Any authenticated user can view reports; no role-specific authorization is applied.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: month
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^\d{4}-\d{2}$'
 *         description: Month to report in YYYY-MM format.
 *         example: "2026-12"
 *     responses:
 *       200:
 *         description: Monthly report retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 succes:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     month:
 *                       type: string
 *                     employees:
 *                       type: array
 *                       items:
 *                         type: object
 *                         additionalProperties: true
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Authenticated user not found
 *
 * /api/reports/department/{departmentId}:
 *   get:
 *     summary: Retrieve an attendance report for a department
 *     description: Requires a valid JWT bearer token. Any authenticated user can view reports; no role-specific authorization is applied.
 *     tags:
 *       - Reports
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: departmentId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Department ID
 *       - in: query
 *         name: fromDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Start of the report range in YYYY-MM-DD format.
 *       - in: query
 *         name: toDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: End of the report range in YYYY-MM-DD format.
 *     responses:
 *       200:
 *         description: Department report retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 succes:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     departmentId:
 *                       type: string
 *                       format: uuid
 *                     fromDate:
 *                       type: string
 *                       format: date
 *                     toDate:
 *                       type: string
 *                       format: date
 *                     totalRecord:
 *                       type: integer
 *                     records:
 *                       type: array
 *                       items:
 *                         type: object
 *                         additionalProperties: true
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Authenticated user not found
 */
reportRoutes.use(protect);

reportRoutes.get("/daily", reportController.getDailyReport);
reportRoutes.get("/monthly", reportController.getMonthlyReport);
reportRoutes.get(
  "/department/:departmentId",
  reportController.getDepartmentReport,
);

export default reportRoutes;
