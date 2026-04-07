import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { userId, sessionClaims } = auth();
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only allow admins to create test data
    let role = (sessionClaims?.metadata as { role?: string })?.role;
    
    if (!role || role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden - Admin only' }, { status: 403 });
    }

    // Get a student and lesson to create test attendance
    const student = await prisma.student.findFirst();
    const lesson = await prisma.lesson.findFirst();
    
    if (!student || !lesson) {
      return NextResponse.json({ error: 'No students or lessons found' }, { status: 404 });
    }

    // Create test attendance record for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const attendance = await prisma.attendance.create({
      data: {
        studentId: student.id,
        lessonId: lesson.id,
        date: today,
        present: true,
      },
      include: {
        student: {
          select: { name: true, surname: true, email: true }
        },
        lesson: {
          select: { 
            name: true,
            subject: { select: { name: true } },
            class: { select: { name: true } }
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      attendance,
      message: 'Test attendance record created successfully'
    });

  } catch (error) {
    console.error('Test creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create test attendance' },
      { status: 500 }
    );
  }
}
