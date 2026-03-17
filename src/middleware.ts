import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/admin(.*)",
  "/student(.*)", 
  "/teacher(.*)",
  "/parent(.*)",
  "/list/teachers",
  "/list/students",
  "/list/parents",
  "/list/subjects",
  "/list/classes",
  "/list/exams",
  "/list/assignments",
  "/list/results",
  "/list/attendance",
  "/list/events",
  "/list/announcements",
]);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = auth();
  const pathname = req.nextUrl.pathname;

  console.log("Middleware - pathname:", pathname);
  console.log("Middleware - userId:", userId);

  // Always allow sign-in page
  if (pathname.startsWith("/sign-in")) {
    return NextResponse.next();
  }

  // Not logged in → redirect to sign-in
  if (!userId && isProtectedRoute(req)) {
    console.log("Middleware - redirecting to sign-in (no userId)");
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  // Get user role - try multiple methods to find it
  let role = undefined;
  
  // Method 1: Try sessionClaims first
  const { sessionClaims } = auth();
  role = (sessionClaims?.metadata as { role?: string })?.role;
  
  // Method 2: If not found, try getting from user directly
  if (!role && userId) {
    try {
      const { clerkClient } = await import("@clerk/nextjs/server");
      const user = await clerkClient.users.getUser(userId);
      role = user.publicMetadata.role as string;
    } catch (error) {
      console.log("Error getting user role:", error);
    }
  }

  console.log("Middleware - final role:", role);

  // Logged in but role missing → sign-in
  if (userId && !role) {
    console.log("Middleware - redirecting to sign-in (no role)");
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  // Role-based access control
  const routeAccessMap: Record<string, string[]> = {
    "/admin(.*)": ["admin"],
    "/student(.*)": ["student"],
    "/teacher(.*)": ["teacher"],
    "/parent(.*)": ["parent"],
    "/list/teachers": ["admin", "teacher"],
    "/list/students": ["admin", "teacher"],
    "/list/parents": ["admin", "teacher"],
    "/list/subjects": ["admin"],
    "/list/classes": ["admin", "teacher"],
    "/list/exams": ["admin", "teacher", "student", "parent"],
    "/list/assignments": ["admin", "teacher", "student", "parent"],
    "/list/results": ["admin", "teacher", "student", "parent"],
    "/list/attendance": ["admin", "teacher", "student", "parent"],
    "/list/events": ["admin", "teacher", "student", "parent"],
    "/list/announcements": ["admin", "teacher", "student", "parent"],
  };

  for (const [route, allowedRoles] of Object.entries(routeAccessMap)) {
    const matcher = createRouteMatcher([route]);
    if (matcher(req) && !allowedRoles.includes(role || "")) {
      return NextResponse.redirect(new URL(`/${role || "sign-in"}`, req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|.*\\..*).*)",
    "/(api|trpc)(.*)",
  ],
};
