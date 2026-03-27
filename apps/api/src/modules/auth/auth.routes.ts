import { Router } from "express";
import * as authController from "./auth.controller.js";
import { authenticate } from "@/middleware/auth.js";

const router = Router();

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/refresh", authController.refreshToken);
router.post("/forgot-password", authController.forgotPassword);

// Protected routes
router.post("/logout", authenticate, authController.logout);
router.get("/me", authenticate, authController.getCurrentUser);

export { router as authRoutes };
