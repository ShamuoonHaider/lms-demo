import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: string;
  email: string;
  name: string;
  role: "student" | "instructor" | "dept_admin" | "super_admin" | "guest";
  profilePicture?: string;
  isVerified: boolean;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

// Mock users for testing
export const mockUsers = {
  student: {
    id: "1",
    email: "student@lms.demo",
    name: "John Student",
    role: "student" as const,
    isVerified: true,
  },
  instructor: {
    id: "2",
    email: "instructor@lms.demo",
    name: "Dr. Sarah Johnson",
    role: "instructor" as const,
    isVerified: true,
  },
  admin: {
    id: "3",
    email: "admin@lms.demo",
    name: "Admin User",
    role: "super_admin" as const,
    isVerified: true,
  },
};

// Mock login function
export const mockLogin = async (email: string, password: string): Promise<{ user: User; token: string }> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Check credentials (any password works for demo)
  const lowerEmail = email.toLowerCase();
  
  if (lowerEmail.includes("student")) {
    return { user: mockUsers.student, token: "mock-student-token" };
  }
  if (lowerEmail.includes("instructor")) {
    return { user: mockUsers.instructor, token: "mock-instructor-token" };
  }
  if (lowerEmail.includes("admin")) {
    return { user: mockUsers.admin, token: "mock-admin-token" };
  }

  throw new Error("Invalid credentials. Try student@lms.demo, instructor@lms.demo, or admin@lms.demo");
};

// Mock register function
export const mockRegister = async (data: {
  name: string;
  email: string;
  role: string;
}): Promise<{ user: User; token: string }> => {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const user: User = {
    id: Date.now().toString(),
    email: data.email,
    name: data.name,
    role: data.role as User["role"],
    isVerified: true,
  };

  return { user, token: "mock-register-token" };
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: (user, token) => {
        localStorage.setItem("access_token", token);
        set({ user, isAuthenticated: true, isLoading: false });
      },
      logout: () => {
        localStorage.removeItem("access_token");
        set({ user: null, isAuthenticated: false, isLoading: false });
      },
      updateUser: (userData) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        })),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);
