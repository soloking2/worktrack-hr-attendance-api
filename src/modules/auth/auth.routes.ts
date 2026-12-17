import express from "express"
import { getUser, loginUser } from "./auth.controller.ts";
import validate from "../../middleware/validate.middleware.ts";
import {loginSchema} from "./auth.validation.ts";
import protect from "../../middleware/auth.middleware.ts";

const authRoutes = express.Router();

authRoutes.post("/login", validate(loginSchema), loginUser);
authRoutes.get("/me", protect, getUser);

export default authRoutes;
