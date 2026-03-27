import { Router } from "express";
import prisma from "@/config/database.js";
import { authenticate } from "@/middleware/auth.js";
import type { AuthRequest } from "@/types/index.js";
import { AppError } from "@/middleware/error-handler.js";

const router = Router();

// Get current user's notifications
router.get("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
    }

    const { unreadOnly, page = "1", limit = "20" } = req.query;

    const notifications = await prisma.notification.findMany({
      where: {
        userId: req.user.userId,
        ...(unreadOnly === "true" && { isRead: false }),
      },
      orderBy: { createdAt: "desc" },
      skip: (parseInt(page as string) - 1) * parseInt(limit as string),
      take: parseInt(limit as string),
    });

    const total = await prisma.notification.count({
      where: {
        userId: req.user.userId,
        ...(unreadOnly === "true" && { isRead: false }),
      },
    });

    res.json({
      success: true,
      data: notifications,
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
});

// Mark notification as read
router.patch("/:id/read", authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
    }

    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw new AppError("Notification not found", 404, "NOTIFICATION_NOT_FOUND");
    }

    if (notification.userId !== req.user.userId) {
      throw new AppError("Not authorized", 403, "FORBIDDEN");
    }

    await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: "Notification marked as read",
    });
  } catch (error) {
    next(error);
  }
});

// Mark all notifications as read
router.post("/read-all", authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
    }

    await prisma.notification.updateMany({
      where: {
        userId: req.user.userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    next(error);
  }
});

export { router as notificationRoutes };
