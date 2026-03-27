import { Router } from "express";
import prisma from "@/config/database.js";
import { authenticate, requireRole } from "@/middleware/auth.js";
import type { AuthRequest } from "@/types/index.js";
import { AppError } from "@/middleware/error-handler.js";
import { z } from "zod";

const router = Router();

const createAssignmentSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  dueDate: z.string().datetime(),
  maxPoints: z.number().int().positive().optional().default(100),
  instructions: z.string().optional(),
});

// Get assignments for a course
router.get("/course/:courseId", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { courseId } = req.params;

    const assignments = await prisma.assignment.findMany({
      where: { courseId },
      include: {
        _count: {
          select: {
            submissions: true,
          },
        },
      },
      orderBy: { dueDate: "asc" },
    });

    res.json({
      success: true,
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
});

// Get assignment by ID
router.get("/:id", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const assignment = await prisma.assignment.findUnique({
      where: { id },
      include: {
        course: {
          select: {
            title: true,
            instructorId: true,
          },
        },
      },
    });

    if (!assignment) {
      throw new AppError("Assignment not found", 404, "ASSIGNMENT_NOT_FOUND");
    }

    res.json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
});

// Create assignment (instructor only)
router.post(
  "/",
  authenticate,
  requireRole("instructor", "super_admin"),
  async (req: AuthRequest, res, next) => {
    try {
      const validatedData = createAssignmentSchema.parse(req.body);

      const assignment = await prisma.assignment.create({
        data: {
          ...validatedData,
          dueDate: new Date(validatedData.dueDate),
          courseId: validatedData.courseId,
        },
      });

      res.status(201).json({
        success: true,
        data: assignment,
        message: "Assignment created successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as assignmentRoutes };
