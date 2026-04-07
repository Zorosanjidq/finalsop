import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const [subjects, classes] = await Promise.all([
      prisma.subject.findMany({ select: { id: true, name: true } }),
      prisma.class.findMany({ select: { id: true, name: true } })
    ]);

    return NextResponse.json({ subjects, classes });
  } catch (error) {
    console.error("Error fetching teacher related data:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
