import { Router } from "express";
import prisma from "@/config/database.js";
import { authenticate } from "@/middleware/auth.js";
import type { AuthRequest } from "@/types/index.js";
import { AppError } from "@/middleware/error-handler.js";
import { z } from "zod";

const router = Router();

const sendMessageSchema = z.object({
  receiverId: z.string().uuid(),
  body: z.string().min(1, "Message body is required"),
});

// Get user's conversations (messages sent and received)
router.get("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
    }

    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: req.user.userId }, { receiverId: req.user.userId }],
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            profilePicture: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            profilePicture: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    res.json({
      success: true,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
});

// Get messages with a specific user
router.get("/conversation/:userId", authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
    }

    const { userId } = req.params;

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: req.user.userId, receiverId: userId },
          { senderId: userId, receiverId: req.user.userId },
        ],
      },
      orderBy: { createdAt: "asc" },
    });

    res.json({
      success: true,
      data: messages,
    });
  } catch (error) {
    next(error);
  }
});

// Send a message
router.post("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
    }

    const validatedData = sendMessageSchema.parse(req.body);

    const message = await prisma.message.create({
      data: {
        senderId: req.user.userId,
        receiverId: validatedData.receiverId,
        body: validatedData.body,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            profilePicture: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            profilePicture: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: message,
      message: "Message sent successfully",
    });
  } catch (error) {
    next(error);
  }
});

// Mark message as read
router.patch("/:id/read", authenticate, async (req: AuthRequest, res, next) => {
  try {
    if (!req.user) {
      throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
    }

    const { id } = req.params;

    const message = await prisma.message.findUnique({
      where: { id },
    });

    if (!message) {
      throw new AppError("Message not found", 404, "MESSAGE_NOT_FOUND");
    }

    if (message.receiverId !== req.user.userId) {
      throw new AppError("Not authorized", 403, "FORBIDDEN");
    }

    await prisma.message.update({
      where: { id },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: "Message marked as read",
    });
  } catch (error) {
    next(error);
  }
});

export { router as messageRoutes };
