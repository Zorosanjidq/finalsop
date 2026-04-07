import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Check total attendance records
    const totalRecords = await prisma.attendance.count();
    
    // Get sample records
    const sampleRecords = await prisma.attendance.findMany({
      take: 3,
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

    // Get counts of students and lessons
    const studentCount = await prisma.student.count();
    const lessonCount = await prisma.lesson.count();
    const classCount = await prisma.class.count();

    return NextResponse.json({
      totalRecords,
      studentCount,
      lessonCount,
      classCount,
      sampleRecords,
      message: totalRecords > 0 ? 'Records found' : 'No attendance records in database'
    });

  } catch (error: any) {
    console.error('Debug error:', error);
    return NextResponse.json(
      { error: 'Failed to debug attendance data', details: error.message },
      { status: 500 }
    );
  }
}
