export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export type UserRole = "student" | "instructor" | "dept_admin" | "super_admin" | "guest";

export type EnrollmentStatus = "pending" | "enrolled" | "completed" | "dropped";

export type SubmissionStatus = "pending" | "submitted" | "graded" | "late";

export type NotificationType = "announcement" | "assignment" | "grade" | "message" | "system";

export type LessonType = "video" | "text" | "quiz" | "assignment";

export type QuestionType = "multiple_choice" | "true_false" | "short_answer";

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: PaginationMeta;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  cursor?: string;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}
