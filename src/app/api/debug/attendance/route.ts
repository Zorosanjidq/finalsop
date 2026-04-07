import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { userId, sessionClaims } = auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get role
    let role = (sessionClaims?.metadata as { role?: string })?.role;
    
    if (!role && userId) {
      try {
        const { clerkClient } = await import('@clerk/nextjs/server');
        const user = await clerkClient.users.getUser(userId);
        role = user.publicMetadata.role as string;
      } catch (error) {
        console.log("Error getting user role:", error);
      }
    }

    // Check total attendance records
    const totalRecords = await prisma.attendance.count();
    
    // Get sample records
    const sampleRecords = await prisma.attendance.findMany({
      take: 5,
      include: {
        student: {
          select: { name: true, surname: true }
        },
        lesson: {
          select: { name: true, class: { select: { name: true } } }
        }
      },
      orderBy: { date: 'desc' }
    });

    // Get all classes
    const classes = await prisma.class.findMany({
      select: { id: true, name: true }
    });

    return NextResponse.json({
      role,
      totalRecords,
      sampleRecords,
      classes,
      message: totalRecords > 0 ? 'Records found' : 'No attendance records in database'
    });

  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json(
      { error: 'Failed to debug attendance data' },
      { status: 500 }
    );
  }
}
