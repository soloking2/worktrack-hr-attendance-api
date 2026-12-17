import type { Request, Response } from "express";
import asyncHandler from "../../utils/asyncHandler.ts";
import { login, getMe } from "./auth.service.ts";

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Log in a user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 6
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Login successful
 *                 data:
 *                   type: object
 *                   properties:
 *                     token:
 *                       type: string
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         email:
 *                           type: string
 *                           format: email
 *                         role:
 *                           type: string
 *                           enum: [ADMIN, HR, MANAGER, REGULAR]
 *                         name:
 *                           type: string
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *                         updatedAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Invalid email or password
 */
export const loginUser = asyncHandler(async(req: Request, res: Response) => {
    const result = await login(req.body);

    res.status(200).json({
        success: true,
        message: "Login successful",
        data: result
    })
});

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get the authenticated user's profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated user profile
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   description: User record returned by the authentication service
 *       401:
 *         description: Missing, invalid, or expired bearer token
 *       404:
 *         description: User not found
 */
export const getUser = asyncHandler(async(req: Request, res: Response) => {
    const result = await getMe(req.user!.id);

    res.status(200).json({
        success: true,
        data: result
    })
})