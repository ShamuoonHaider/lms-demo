import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes that require authentication
const protectedRoutes = ["/student", "/instructor", "/admin"];

// Routes that should redirect to dashboard if already authenticated
const authRoutes = ["/login", "/register", "/reset-password"];

// Role-based route access
const roleBasedRoutes: Record<string, string[]> = {
  student: ["/student"],
  instructor: ["/instructor"],
  admin: ["/admin"],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Get auth state from cookie (in real app, verify JWT token)
  const token = request.cookies.get("auth-storage")?.value;
  const isAuthenticated = !!token;

  // Extract user role from token/cookie (simplified for demo)
  let userRole: string | null = null;
  if (token) {
    try {
      const authData = JSON.parse(decodeURIComponent(token));
      userRole = authData?.state?.user?.role;
    } catch {
      // Invalid token, treat as unauthenticated
    }
  }

  // Protect dashboard routes
  if (protectedRoutes.some((route) => pathname.startsWith(route))) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Check role-based access
    if (userRole) {
      const allowedRoutes = roleBasedRoutes[userRole] || [];
      const isAllowed = allowedRoutes.some((route) => pathname.startsWith(route));

      // Redirect to appropriate dashboard if accessing wrong role's route
      if (!isAllowed && !["/student", "/instructor", "/admin"].includes(pathname)) {
        const roleDashboard = roleBasedRoutes[userRole]?.[0] || "/student";
        return NextResponse.redirect(new URL(roleDashboard, request.url));
      }
    }
  }

  // Redirect authenticated users away from auth pages
  if (authRoutes.some((route) => pathname.startsWith(route))) {
    if (isAuthenticated && userRole) {
      const dashboard = roleBasedRoutes[userRole]?.[0] || "/student";
      return NextResponse.redirect(new URL(dashboard, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*", "/instructor/:path*", "/admin/:path*", "/login", "/register", "/reset-password"],
};
