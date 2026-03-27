import { Router } from "express";
import prisma from "@/config/database.js";
import { authenticate, requireRole } from "@/middleware/auth.js";
import type { AuthRequest } from "@/types/index.js";
import { AppError } from "@/middleware/error-handler.js";

const router = Router();

// Get current user profile
router.get("/me", authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        profilePicture: true,
        isVerified: true,
        createdAt: true,
        department: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

// Update current user profile
router.patch("/me", authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
    }

    const { name, profilePicture } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user.userId },
      data: {
        ...(name && { name }),
        ...(profilePicture && { profilePicture }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        profilePicture: true,
        isVerified: true,
      },
    });

    res.json({
      success: true,
      data: user,
      message: "Profile updated successfully",
    });
  } catch (error) {
    next(error);
  }
});

// Get all users (admin only)
router.get(
  "/",
  authenticate,
  requireRole("super_admin", "dept_admin"),
  async (req: AuthRequest, res, next) => {
    try {
      const { role, departmentId, page = "1", limit = "20" } = req.query;

      const users = await prisma.user.findMany({
        where: {
          ...(role && { role: role as string }),
          ...(departmentId && { departmentId }),
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          profilePicture: true,
          isVerified: true,
          createdAt: true,
        },
        skip: (parseInt(page as string) - 1) * parseInt(limit as string),
        take: parseInt(limit as string),
        orderBy: { createdAt: "desc" },
      });

      const total = await prisma.user.count({
        where: {
          ...(role && { role: role as string }),
          ...(departmentId && { departmentId }),
        },
      });

      res.json({
        success: true,
        data: users,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          totalPages: Math.ceil(total / parseInt(limit as string)),
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get user by ID (admin only)
router.get(
  "/:id",
  authenticate,
  requireRole("super_admin", "dept_admin"),
  async (req: AuthRequest, res, next) => {
    try {
      const { id } = req.params;

      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          profilePicture: true,
          isVerified: true,
          department: {
            select: {
              id: true,
              name: true,
              code: true,
            },
          },
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        throw new AppError("User not found", 404, "USER_NOT_FOUND");
      }

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as userRoutes };
