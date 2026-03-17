const { PrismaClient, Day } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixLessons() {
  try {
    console.log('=== Creating proper lessons for ilayaraja ===');
    
    const userId = 'user_397V05KKbgQz0OrrJmj39JCeCFU';
    
    // Create lessons with proper school hours (8 AM - 4 PM)
    const lessons = [
      {
        name: '4A - Physics',
        day: Day.MONDAY,
        startTime: new Date(2026, 1, 3, 8, 0, 0), // Monday 8:00 AM
        endTime: new Date(2026, 1, 3, 9, 30, 0),   // Monday 9:30 AM
        subjectId: 6, // Physics
        classId: 4,   // 4A
        teacherId: userId
      },
      {
        name: '1A - Chemistry',
        day: Day.MONDAY,
        startTime: new Date(2026, 1, 3, 10, 0, 0), // Monday 10:00 AM
        endTime: new Date(2026, 1, 3, 11, 30, 0),  // Monday 11:30 AM
        subjectId: 7, // Chemistry
        classId: 1,   // 1A
        teacherId: userId
      },
      {
        name: '3B - Mathematics',
        day: Day.TUESDAY,
        startTime: new Date(2026, 1, 4, 9, 0, 0),  // Tuesday 9:00 AM
        endTime: new Date(2026, 1, 4, 10, 30, 0),   // Tuesday 10:30 AM
        subjectId: 1, // Mathematics
        classId: 3,   // 3B
        teacherId: userId
      },
      {
        name: '2A - Science',
        day: Day.WEDNESDAY,
        startTime: new Date(2026, 1, 5, 11, 0, 0), // Wednesday 11:00 AM
        endTime: new Date(2026, 1, 5, 12, 30, 0),  // Wednesday 12:30 PM
        subjectId: 2, // Science
        classId: 2,   // 2A
        teacherId: userId
      },
      {
        name: '5C - English',
        day: Day.THURSDAY,
        startTime: new Date(2026, 1, 6, 14, 0, 0), // Thursday 2:00 PM
        endTime: new Date(2026, 1, 6, 15, 30, 0),  // Thursday 3:30 PM
        subjectId: 3, // English
        classId: 5,   // 5C
        teacherId: userId
      },
      {
        name: '4A - Physics Lab',
        day: Day.FRIDAY,
        startTime: new Date(2026, 1, 7, 13, 0, 0), // Friday 1:00 PM
        endTime: new Date(2026, 1, 7, 15, 0, 0),  // Friday 3:00 PM
        subjectId: 6, // Physics
        classId: 4,   // 4A
        teacherId: userId
      }
    ];

    for (const lesson of lessons) {
      await prisma.lesson.create({
        data: lesson
      });
      console.log(`Created: ${lesson.name} on ${lesson.day}`);
    }

    console.log('\n=== Verifying created lessons ===');
    const userLessons = await prisma.lesson.findMany({
      where: { teacherId: userId },
      include: {
        subject: { select: { name: true } },
        class: { select: { name: true } }
      }
    });
    
    console.log(`Created ${userLessons.length} lessons for ilayaraja:`);
    userLessons.forEach(l => {
      console.log(`- ${l.name}: ${l.subject?.name} for ${l.class?.name} on ${l.day}`);
      console.log(`  Time: ${l.startTime.toLocaleTimeString()} -> ${l.endTime.toLocaleTimeString()}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixLessons();
