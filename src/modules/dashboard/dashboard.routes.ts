import { Router } from "express";
import { getSummary, getToday, getWeekly } from "./dashboard.controller.ts";
import protect from "../../middleware/auth.middleware.ts";

const dashboardRoutes = Router();

/**
 * @swagger
 * tags:
 *   - name: Dashboard
 *     description: Attendance and workforce dashboard metrics
 *
 * /api/dashboard/summary:
 *   get:
 *     summary: Retrieve the dashboard summary
 *     description: Requires a valid JWT bearer token. Any authenticated user can view the dashboard; no role-specific authorization is applied. The summary includes active employee and department totals and attendance metrics for the current month.
 *     tags:
 *       - Dashboard
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard summary retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalEmployees:
 *                       type: integer
 *                     totalDepartments:
 *                       type: integer
 *                     monthlySummary:
 *                       type: object
 *                       properties:
 *                         month:
 *                           type: string
 *                           example: "2026-12"
 *                         totalRecords:
 *                           type: integer
 *                         totalPresent:
 *                           type: integer
 *                         totalAbsent:
 *                           type: array
 *                           items:
 *                             type: object
 *                             additionalProperties: true
 *                         totalLate:
 *                           type: integer
 *                         avgWorkingMinutes:
 *                           type: integer
 *                         avgWorkingHours:
 *                           type: string
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Authenticated user not found
 *
 * /api/dashboard/today:
 *   get:
 *     summary: Retrieve today's dashboard metrics
 *     description: Requires a valid JWT bearer token. Any authenticated user can view the dashboard; no role-specific authorization is applied.
 *     tags:
 *       - Dashboard
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Today's dashboard retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                     totalActiveEmployee:
 *                       type: integer
 *                     checkIn:
 *                       type: integer
 *                     checkOut:
 *                       type: integer
 *                     present:
 *                       type: integer
 *                     late:
 *                       type: array
 *                       items:
 *                         type: object
 *                         additionalProperties: true
 *                     absent:
 *                       type: array
 *                       items:
 *                         type: object
 *                         additionalProperties: true
 *                     notYetCheckedIn:
 *                       type: integer
 *                     recentActivity:
 *                       type: array
 *                       items:
 *                         type: object
 *                         additionalProperties: true
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Authenticated user not found
 *
 * /api/dashboard/weekly:
 *   get:
 *     summary: Retrieve this week's dashboard metrics
 *     description: Requires a valid JWT bearer token. Any authenticated user can view the dashboard; no role-specific authorization is applied. Metrics cover the current calendar week.
 *     tags:
 *       - Dashboard
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Weekly dashboard retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     date:
 *                       type: string
 *                       format: date
 *                       description: Current date
 *                     totalActiveEmployee:
 *                       type: integer
 *                     checkIn:
 *                       type: integer
 *                     checkOut:
 *                       type: integer
 *                     present:
 *                       type: integer
 *                     late:
 *                       type: array
 *                       items:
 *                         type: object
 *                         additionalProperties: true
 *                     absent:
 *                       type: array
 *                       items:
 *                         type: object
 *                         additionalProperties: true
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Authenticated user not found
 */
dashboardRoutes.use(protect);

dashboardRoutes.get("/summary", getSummary);
dashboardRoutes.get("/today", getToday);
dashboardRoutes.get("/weekly", getWeekly);


export default dashboardRoutes;