import { Router } from "express";

import * as shiftController from "./shift.controller.ts";
import validate from "../../middleware/validate.middleware.ts";
import { createShiftSchema, updateShiftSchema, assignShiftSchema } from "./shift.validation.ts";
import protect from "../../middleware/auth.middleware.ts";
import authorize from "../../middleware/role.middleware.ts";

const shiftRoutes = Router();

/**
 * @swagger
 * tags:
 *   - name: Shifts
 *     description: Shift schedules and employee shift assignments
 *
 * /api/shifts:
 *   get:
 *     summary: Retrieve all shifts
 *     description: Requires a valid JWT bearer token. Any authenticated user can retrieve shifts.
 *     tags:
 *       - Shifts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Page number
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Number of shifts per page
 *     responses:
 *       200:
 *         description: Shifts retrieved successfully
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
 *                     shifts:
 *                       type: array
 *                       items:
 *                         type: object
 *                         additionalProperties: true
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *   post:
 *     summary: Create a shift
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role.
 *     tags:
 *       - Shifts
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - startTime
 *               - endTime
 *             properties:
 *               name:
 *                 type: string
 *               startTime:
 *                 type: string
 *                 pattern: '^\d{2}:\d{2}$'
 *                 example: "09:00"
 *               endTime:
 *                 type: string
 *                 pattern: '^\d{2}:\d{2}$'
 *                 example: "17:00"
 *               graceMinutes:
 *                 type: number
 *                 minimum: 0
 *                 default: 15
 *               expectedHours:
 *                 type: number
 *                 minimum: 0
 *                 default: 8
 *               overtimeAfterMinutes:
 *                 type: number
 *                 minimum: 0
 *                 default: 400
 *               isNightShift:
 *                 type: boolean
 *                 default: false
 *     responses:
 *       201:
 *         description: Shift created successfully
 *       400:
 *         description: Request validation failed
 *       401:
 *         description: Authentication required or user is not authorized
 *       409:
 *         description: A shift with this name already exists
 *
 * /api/shifts/{id}:
 *   get:
 *     summary: Retrieve a shift by ID
 *     description: Requires a valid JWT bearer token. Any authenticated user can retrieve a shift.
 *     tags:
 *       - Shifts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Shift ID
 *     responses:
 *       200:
 *         description: Shift retrieved successfully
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
 *                   additionalProperties: true
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Shift not found
 *   patch:
 *     summary: Update a shift
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role.
 *     tags:
 *       - Shifts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Shift ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               startTime:
 *                 type: string
 *                 pattern: '^\\d{2}:\\d{2}$'
 *                 example: "09:00"
 *               endTime:
 *                 type: string
 *                 pattern: '^\\d{2}:\\d{2}$'
 *                 example: "17:00"
 *               graceMinutes:
 *                 type: number
 *                 minimum: 0
 *               expectedHours:
 *                 type: number
 *                 minimum: 0
 *               overtimeAfterMinutes:
 *                 type: number
 *                 minimum: 0
 *               isNightShift:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Shift updated successfully
 *       400:
 *         description: Request validation failed
 *       401:
 *         description: Authentication required or user is not authorized
 *       404:
 *         description: Shift not found
 *   delete:
 *     summary: Delete a shift
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role. A shift with assigned employees cannot be deleted.
 *     tags:
 *       - Shifts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Shift ID
 *     responses:
 *       204:
 *         description: Shift deleted successfully
 *       400:
 *         description: Shift has assigned employees
 *       401:
 *         description: Authentication required or user is not authorized
 *       404:
 *         description: Shift not found
 *
 * /api/shifts/{employeeId}/assign-shift:
 *   post:
 *     summary: Assign a shift to an employee
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role. Replaces the employee's currently active shift assignment.
 *     tags:
 *       - Shifts
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: employeeId
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - shiftId
 *               - startDate
 *               - endDate
 *             properties:
 *               shiftId:
 *                 type: string
 *                 format: uuid
 *               startDate:
 *                 type: string
 *                 format: date
 *               endDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Shift assigned successfully
 *       400:
 *         description: Request validation failed or employee is inactive
 *       401:
 *         description: Authentication required or user is not authorized
 *       404:
 *         description: Shift or employee not found
 */

shiftRoutes.use(protect);

shiftRoutes.get("/", shiftController.getAllShifts);
shiftRoutes.get("/:id", shiftController.getById);

shiftRoutes.use(authorize("ADMIN", "HR"));
shiftRoutes.post("/", validate(createShiftSchema), shiftController.create);
shiftRoutes.patch("/:id", validate(updateShiftSchema), shiftController.update);
shiftRoutes.delete("/:id", shiftController.remove);
shiftRoutes.post("/:employeeId/assign-shift", validate(assignShiftSchema), shiftController.assignShift);


export default shiftRoutes;

