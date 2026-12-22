import {Router} from "express";
import * as employeeController from "./employee.controller.ts";
import validate from "../../middleware/validate.middleware.ts";
import { createEmployeeSchema, updateEmployeeSchema } from "./employee.validation.ts";
import protect from "../../middleware/auth.middleware.ts";
import authorize from "../../middleware/role.middleware.ts";
import { upload } from "../../utils/upload.ts";

const employeeRoutes = Router();

/**
 * @swagger
 * tags:
 *   - name: Employees
 *     description: Employee records and CSV import
 *
 * /api/employees:
 *   get:
 *     summary: Retrieve employees
 *     description: Requires a valid JWT bearer token. Any authenticated user can retrieve employees.
 *     tags:
 *       - Employees
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number (defaults to 1)
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *         description: Number of employees per page (defaults to 50)
 *       - in: query
 *         name: departmentId
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Filter by department ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, INACTIVE]
 *         description: Filter by employee status
 *     responses:
 *       200:
 *         description: Employees retrieved successfully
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
 *                     employees:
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
 *     summary: Create an employee
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role.
 *     tags:
 *       - Employees
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - employeeCode
 *               - firstName
 *               - lastName
 *               - departmentId
 *               - hireDate
 *             properties:
 *               employeeCode:
 *                 type: string
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               departmentId:
 *                 type: string
 *                 format: uuid
 *               jobTitle:
 *                 type: string
 *               hireDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Employee created
 *       400:
 *         description: Request validation failed
 *       401:
 *         description: Authentication required or user is not authorized
 *
 * /api/employees/template-csv:
 *   get:
 *     summary: Download the employee CSV template
 *     description: Requires a valid JWT bearer token. Any authenticated user can download the template.
 *     tags:
 *       - Employees
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: CSV template file
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 *               example: "employeeCode,firstName,lastName,email,phone,departmentName,jobTitle,hireDate"
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *
 * /api/employees/{id}:
 *   get:
 *     summary: Retrieve an employee by ID
 *     description: Requires a valid JWT bearer token. Any authenticated user can retrieve an employee.
 *     tags:
 *       - Employees
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     responses:
 *       200:
 *         description: Employee retrieved
 *       401:
 *         description: Authentication required or bearer token is invalid or expired
 *       404:
 *         description: Employee not found
 *   patch:
 *     summary: Update an employee
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role.
 *     tags:
 *       - Employees
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *             properties:
 *               employeeCode:
 *                 type: string
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *               departmentId:
 *                 type: string
 *                 format: uuid
 *               jobTitle:
 *                 type: string
 *     responses:
 *       200:
 *         description: Employee updated
 *       400:
 *         description: Request validation failed
 *       401:
 *         description: Authentication required or user is not authorized
 *       404:
 *         description: Employee not found
 *   delete:
 *     summary: Deactivate an employee
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role. This marks the employee inactive rather than deleting the record.
 *     tags:
 *       - Employees
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     responses:
 *       204:
 *         description: Employee deactivated
 *       401:
 *         description: Authentication required or user is not authorized
 *       404:
 *         description: Employee not found
 *
 * /api/employees/impport-csv:
 *   post:
 *     summary: Import employees from a CSV file
 *     description: Requires a valid JWT bearer token and the ADMIN or HR role. Upload a CSV file no larger than 5 MB.
 *     tags:
 *       - Employees
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV with employeeCode, firstName, lastName, departmentName, and hireDate columns
 *     responses:
 *       200:
 *         description: CSV import completed; per-row failures are returned in data.errors
 *       400:
 *         description: CSV file is missing or request validation failed
 *       401:
 *         description: Authentication required or user is not authorized
 */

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