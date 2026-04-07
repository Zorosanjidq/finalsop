import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// GET - Fetch all assignments
export const GET = async (req: Request) => {
  try {
    const { userId, sessionClaims } = auth();
    let role = (sessionClaims?.metadata as { role?: string })?.role;
    
    // Try to get role from publicMetadata if not found in sessionClaims
    if (!role && userId) {
      try {
        const { clerkClient } = await import("@clerk/nextjs/server");
        const user = await clerkClient.users.getUser(userId);
        role = user.publicMetadata.role as string;
      } catch (error) {
        console.log("Error getting user role from publicMetadata:", error);
      }
    }

    console.log("=== ASSIGNMENTS API DEBUG ===");
    console.log("User ID:", userId);
    console.log("Role:", role);
    console.log("=== ASSIGNMENTS API DEBUG END ===");

    const assignments = await prisma.assignment.findMany({
      include: {
        lesson: {
          include: {
            subject: true,
            class: true,
            teacher: true,
          },
        },
      },
      orderBy: {
        startDate: "desc",
      },
    });

    return NextResponse.json(assignments);
  } catch (error) {
    console.error("Error fetching assignments:", error);
    return NextResponse.json(
      { error: "Failed to fetch assignments" },
      { status: 500 }
    );
  }
};

// POST - Create new assignment
export const POST = async (req: Request) => {
  try {
    const { userId, sessionClaims } = auth();
    let role = (sessionClaims?.metadata as { role?: string })?.role;
    
    // Try to get role from publicMetadata if not found in sessionClaims
    if (!role && userId) {
      try {
        const { clerkClient } = await import("@clerk/nextjs/server");
        const user = await clerkClient.users.getUser(userId);
        role = user.publicMetadata.role as string;
      } catch (error) {
        console.log("Error getting user role from publicMetadata:", error);
      }
    }

    if (!userId || (role !== "admin" && role !== "teacher")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { title, startDate, dueDate, lessonId } = body;

    if (!title || !startDate || !dueDate || !lessonId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const assignment = await prisma.assignment.create({
      data: {
        title,
        startDate: new Date(startDate),
        dueDate: new Date(dueDate),
        lessonId,
      },
      include: {
        lesson: {
          include: {
            subject: true,
            class: true,
            teacher: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Assignment created successfully",
      data: assignment,
    });
  } catch (error) {
    console.error("Error creating assignment:", error);
    return NextResponse.json(
      { error: "Failed to create assignment" },
      { status: 500 }
    );
  }
};
