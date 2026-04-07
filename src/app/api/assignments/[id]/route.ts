import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

// PUT - Update assignment
export const PUT = async (req: Request, { params }: { params: { id: string } }) => {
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
    const assignmentId = parseInt(params.id);

    if (!title || !startDate || !dueDate || !lessonId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Check if assignment exists
    const existingAssignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
    });

    if (!existingAssignment) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    const assignment = await prisma.assignment.update({
      where: {
        id: assignmentId,
      },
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
      message: "Assignment updated successfully",
      data: assignment,
    });
  } catch (error) {
    console.error("Error updating assignment:", error);
    return NextResponse.json(
      { error: "Failed to update assignment" },
      { status: 500 }
    );
  }
};

// DELETE - Delete assignment
export const DELETE = async (req: Request, { params }: { params: { id: string } }) => {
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

    const assignmentId = parseInt(params.id);

    // Check if assignment exists
    const existingAssignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
    });

    if (!existingAssignment) {
      return NextResponse.json(
        { error: "Assignment not found" },
        { status: 404 }
      );
    }

    await prisma.assignment.delete({
      where: {
        id: assignmentId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Assignment deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting assignment:", error);
    return NextResponse.json(
      { error: "Failed to delete assignment" },
      { status: 500 }
    );
  }
};
