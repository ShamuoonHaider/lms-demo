import { Router } from "express";
import prisma from "@/config/database.js";
import { authenticate } from "@/middleware/auth.js";
import type { AuthRequest } from "@/types/index.js";
import { AppError } from "@/middleware/error-handler.js";

const router = Router();

// Get quizzes for a course
router.get("/course/:courseId", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { courseId } = req.params;

    const quizzes = await prisma.quiz.findMany({
      where: { courseId, isPublished: true },
      include: {
        _count: {
          select: {
            questions: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      success: true,
      data: quizzes,
    });
  } catch (error) {
    next(error);
  }
});

// Get quiz by ID
router.get("/:id", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!quiz) {
      throw new AppError("Quiz not found", 404, "QUIZ_NOT_FOUND");
    }

    res.json({
      success: true,
      data: quiz,
    });
  } catch (error) {
    next(error);
  }
});

export { router as quizRoutes };
