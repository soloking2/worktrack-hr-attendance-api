import type { Response, Request } from "express";
import asyncHandler from "../../utils/asyncHandler.ts";
import { DepartmentService } from "./department.service.ts";


const departmentService = new DepartmentService();

/**
 * @swagger
 * /api/departments:
 *   get:
 *     summary: Retrieve all departments
 *     tags:
 *       - Departments
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Departments retrieved successfully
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
 */
export const getAllDepartments = asyncHandler(async(req: Request, res: Response) => {
    const departments = await departmentService.getAll();

    res.status(200).json({
        success: true,
        message: "Department retrieved successfully",
        data: departments
    })
})

/**
 * @swagger
 * /api/departments/{id}:
 *   get:
 *     summary: Retrieve a department by ID
 *     tags:
 *       - Departments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       200:
 *         description: Department retrieved successfully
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
 */
export const getDepartmentById = asyncHandler(async(req: Request, res: Response) => {
    const department = await departmentService.getById(req.params.id as string);

    res.status(200).json({
        success: true,
        message: "Department retrieved successfully",
        data: department
    })
})

/**
 * @swagger
 * /api/departments:
 *   post:
 *     summary: Create a department
 *     tags:
 *       - Departments
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             additionalProperties: true
 *     responses:
 *       201:
 *         description: Department created successfully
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
 */
export const createDepartment = asyncHandler(async(req: Request, res: Response) => {
    const department = await departmentService.create(req.body, req.user?.id);

    res.status(201).json({
        success: true,
        message: "Department created successfully",
        data: department
    })
})

/**
 * @swagger
 * /api/departments/{id}:
 *   put:
 *     summary: Update a department
 *     tags:
 *       - Departments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             additionalProperties: true
 *     responses:
 *       201:
 *         description: Department updated successfully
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
 */
export const updateDepartment = asyncHandler(async(req: Request, res: Response) => {
    const department = await departmentService.update(req.params.id as string, req.body, req.user?.id);

    res.status(201).json({
        success: true,
        message: "Department updated successfully",
        data: department
    })
})

/**
 * @swagger
 * /api/departments/{id}:
 *   delete:
 *     summary: Delete a department
 *     tags:
 *       - Departments
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Department ID
 *     responses:
 *       204:
 *         description: Department deleted successfully
 */
export const deleteDepartment = asyncHandler(async(req: Request, res: Response) => {
    await departmentService.delete(req.params.id as string, req.user?.id);

    res.status(204).json({
        success: true,
        message: "Department deleted successfully",
        
    })
})

