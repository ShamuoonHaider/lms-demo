import { Router } from "express";
import prisma from "@/config/database.js";
import { authenticate, requireRole, optionalAuth } from "@/middleware/auth.js";
import type { AuthRequest } from "@/types/index.js";
import { AppError } from "@/middleware/error-handler.js";
import { z } from "zod";

const router = Router();

const createCourseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  credits: z.number().int().positive().optional().default(3),
  departmentId: z.string().uuid().optional(),
});

const updateCourseSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  credits: z.number().int().positive().optional(),
  status: z.enum(["draft", "published", "archived"]).optional(),
});

// Get all courses (public - published only)
router.get("/", optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const { search, departmentId, page = "1", limit = "20" } = req.query;

    const courses = await prisma.course.findMany({
      where: {
        status: "published",
        ...(search && {
          OR: [
            { title: { contains: search as string, mode: "insensitive" } },
            { description: { contains: search as string, mode: "insensitive" } },
          ],
        }),
        ...(departmentId && { departmentId: departmentId as string }),
      },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            profilePicture: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
      skip: (parseInt(page as string) - 1) * parseInt(limit as string),
      take: parseInt(limit as string),
      orderBy: { createdAt: "desc" },
    });

    const total = await prisma.course.count({
      where: {
        status: "published",
        ...(search && {
          OR: [
            { title: { contains: search as string, mode: "insensitive" } },
            { description: { contains: search as string, mode: "insensitive" } },
          ],
        }),
        ...(departmentId && { departmentId: departmentId as string }),
      },
    });

    res.json({
      success: true,
      data: courses,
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

// Get course by ID (public for published, enrolled users for any)
router.get("/:id", optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            profilePicture: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        modules: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              select: {
                id: true,
                title: true,
                type: true,
                duration: true,
                isPublished: true,
              },
            },
          },
        },
      },
    });

    if (!course) {
      throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
    }

    // Check if course is published or user is enrolled/instructor
    if (course.status !== "published") {
      if (!req.user) {
        throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
      }

      const isEnrolled = await prisma.enrollment.findFirst({
        where: {
          userId: req.user.userId,
          courseId: id,
        },
      });

      const isInstructor = course.instructorId === req.user.userId;
      const isAdmin = req.user.role === "super_admin" || req.user.role === "dept_admin";

      if (!isEnrolled && !isInstructor && !isAdmin) {
        throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
      }
    }

    res.json({
      success: true,
      data: course,
    });
  } catch (error) {
    next(error);
  }
});

// Create course (instructor only)
router.post(
  "/",
  authenticate,
  requireRole("instructor", "super_admin", "dept_admin"),
  async (req: AuthRequest, res, next) => {
    try {
      if (!req.user) {
        throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
      }

      const validatedData = createCourseSchema.parse(req.body);

      // Generate slug from title
      const slug = validatedData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const course = await prisma.course.create({
        data: {
          ...validatedData,
          slug,
          instructorId: req.user.userId,
        },
        include: {
          instructor: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      res.status(201).json({
        success: true,
        data: course,
        message: "Course created successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

// Update course (instructor/owner or admin only)
router.patch(
  "/:id",
  authenticate,
  requireRole("instructor", "super_admin", "dept_admin"),
  async (req: AuthRequest, res, next) => {
    try {
      if (!req.user) {
        throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
      }

      const { id } = req.params;
      const validatedData = updateCourseSchema.parse(req.body);

      // Check ownership or admin
      const course = await prisma.course.findUnique({
        where: { id },
        select: { instructorId: true },
      });

      if (!course) {
        throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
      }

      const isAdmin = req.user.role === "super_admin" || req.user.role === "dept_admin";
      const isOwner = course.instructorId === req.user.userId;

      if (!isAdmin && !isOwner) {
        throw new AppError("Not authorized to update this course", 403, "FORBIDDEN");
      }

      const updatedCourse = await prisma.course.update({
        where: { id },
        data: validatedData,
      });

      res.json({
        success: true,
        data: updatedCourse,
        message: "Course updated successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

// Delete course (instructor/owner or admin only)
router.delete(
  "/:id",
  authenticate,
  requireRole("instructor", "super_admin", "dept_admin"),
  async (req: AuthRequest, res, next) => {
    try {
      if (!req.user) {
        throw new AppError("Not authenticated", 401, "UNAUTHORIZED");
      }

      const { id } = req.params;

      // Check ownership or admin
      const course = await prisma.course.findUnique({
        where: { id },
        select: { instructorId: true },
      });

      if (!course) {
        throw new AppError("Course not found", 404, "COURSE_NOT_FOUND");
      }

      const isAdmin = req.user.role === "super_admin" || req.user.role === "dept_admin";
      const isOwner = course.instructorId === req.user.userId;

      if (!isAdmin && !isOwner) {
        throw new AppError("Not authorized to delete this course", 403, "FORBIDDEN");
      }

      await prisma.course.delete({
        where: { id },
      });

      res.json({
        success: true,
        message: "Course deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

export { router as courseRoutes };
