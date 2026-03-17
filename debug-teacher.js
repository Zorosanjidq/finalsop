const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugTeacher() {
  try {
    console.log('=== Checking Teachers ===');
    const teachers = await prisma.teacher.findMany({
      take: 5,
      select: { id: true, username: true, name: true, surname: true }
    });
    console.log('Teachers:', teachers);

    console.log('\n=== Checking Lessons ===');
    const lessons = await prisma.lesson.findMany({
      take: 5,
      select: { 
        id: true, 
        name: true, 
        teacherId: true, 
        startTime: true, 
        endTime: true,
        day: true
      }
    });
    console.log('Lessons:', lessons);

    console.log('\n=== Checking Lessons for teacher1 ===');
    const teacher1Lessons = await prisma.lesson.findMany({
      where: { teacherId: 'teacher1' },
      select: { 
        id: true, 
        name: true, 
        teacherId: true, 
        startTime: true, 
        endTime: true,
        day: true
      }
    });
    console.log('Teacher1 lessons:', teacher1Lessons);

    console.log('\n=== Checking Announcements ===');
    const announcements = await prisma.announcement.findMany({
      take: 3,
      select: { id: true, title: true, description: true, date: true }
    });
    console.log('Announcements:', announcements);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugTeacher();
