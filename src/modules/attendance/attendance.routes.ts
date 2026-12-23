import { Router } from "express";
import {checkIn, checkOut, getDailyAttendance, getEmployeeAttendace, processDay, manualEdit} from "./attendance.controller.ts"
import {checkInSchema, checkOutSchema, manualEditSchema, processDaySchema} from "./attendance.validation.ts"
import validate from "../../middleware/validate.middleware.ts";
import protect from "../../middleware/auth.middleware.ts";
import authorize from "../../middleware/role.middleware.ts";

const attendanceRoutes = Router();

/**
 * @swagger
 * tags:
 *   - name: Attendance
 *     description: Employee attendance records and daily processing
 *
 * /api/attendance/check-in:
 *   post:
 *     summary: Record an employee check-in
 *     description: Requires a valid JWT bearer token. Any authenticated user can record a check-in.
 *     tags:
 *       - Attendance
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - employeeId
 *             properties:
 *               employeeId:
 *                 type: string
 *                 format: uuid
 *               timestamp:
 *                 type: string
 *                 format: date-time
 *                 description: Check-in time; defaults to the current time
 *               source:
 *                 type: string
 *                 enum: [MANUAL, CSV, SYSTEM]
 *                 default: MANUAL
 *     responses:
 *       201:
 *         description: Check-in recorded
 *       400:
 *         description: Employee is inactive or already checked in without checking out
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Employee or active shift not found
 *
 * /api/attendance/check-out:
 *   post:
 *     summary: Record an employee check-out
 *     description: Requires a valid JWT bearer token. Any authenticated user can record a check-out.
 *     tags:
 *       - Attendance
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - employeeId
 *             properties:
 *               employeeId:
 *                 type: string
 *                 format: uuid
 *               timestamp:
 *                 type: string
 *                 format: date-time
 *                 description: Check-out time; defaults to the current time
 *               source:
 *                 type: string
 *                 enum: [MANUAL, CSV, SYSTEM]
 *                 default: MANUAL
 *     responses:
 *       200:
 *         description: Check-out recorded
 *       400:
 *         description: Employee is inactive or already checked out
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Employee, today's check-in, or active shift not found
 *
 * /api/attendance/daily:
 *   get:
 *     summary: Retrieve attendance records for a day
 *     description: Requires a valid JWT bearer token. Any authenticated user can view daily attendance.
 *     tags:
 *       - Attendance
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Date to retrieve in YYYY-MM-DD format; defaults to today
 *     responses:
 *       200:
 *         description: Daily attendance retrieved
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
 *                   type: array
 *                   items:
 *                     type: object
 *                     additionalProperties: true
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *
 * /api/attendance/employee/{employeeId}:
 *   get:
 *     summary: Retrieve attendance records for an employee
 *     description: Requires a valid JWT bearer token. Any authenticated user can view employee attendance.
 *     tags:
 *       - Attendance
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: employeeId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Employee ID
 *       - in: query
 *         name: fromDate
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Start of the date range in YYYY-MM-DD format; defaults to today
 *       - in: query
 *         name: toDate
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: End of the date range in YYYY-MM-DD format; defaults to today
 *     responses:
 *       200:
 *         description: Employee attendance retrieved
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *
 * /api/attendance/process-day:
 *   post:
 *     summary: Process attendance for a day
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role. Creates absent records for active employees without an attendance record for the date.
 *     tags:
 *       - Attendance
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - date
 *             properties:
 *               date:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-22"
 *     responses:
 *       200:
 *         description: Day processed
 *       400:
 *         description: Date must use YYYY-MM-DD format
 *       401:
 *         description: Authentication required or user is not authorized
 *
 * /api/attendance/{recordId}/manual-edit:
 *   post:
 *     summary: Manually edit an attendance record
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role.
 *     tags:
 *       - Attendance
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: recordId
 *         required: true
 *         schema:
 *           type: string
 *         description: Attendance record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               checkIn:
 *                 type: string
 *                 format: date-time
 *               checkOut:
 *                 type: string
 *                 format: date-time
 *               status:
 *                 type: string
 *                 enum: [PRESENT, ABSENT, LATE, HALF_DAY, ON_LEAVE]
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Attendance record updated
 *       401:
 *         description: Authentication required or user is not authorized
 *       404:
 *         description: Attendance record not found
 */

attendanceRoutes.use(protect);

attendanceRoutes.post("/check-in", validate(checkInSchema), checkIn);
attendanceRoutes.post("/check-out", validate(checkOutSchema), checkOut);
attendanceRoutes.get("/daily", getDailyAttendance)
attendanceRoutes.get("/employee/:employeeId", getEmployeeAttendace)

attendanceRoutes.use(authorize("ADMIN", "HR"));
attendanceRoutes.post("/process-day", validate(processDaySchema), processDay);
attendanceRoutes.post("/:recordId/manual-edit", validate(manualEditSchema), manualEdit);

export default attendanceRoutes;