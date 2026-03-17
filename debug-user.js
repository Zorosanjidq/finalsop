const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugUser() {
  try {
    console.log('=== All Teachers ===');
    const allTeachers = await prisma.teacher.findMany({
      select: { id: true, username: true, name: true }
    });
    console.log('Available teachers:');
    allTeachers.forEach(t => console.log(`- ${t.id}: ${t.name} (${t.username})`));

    console.log('\n=== Teacher1 Lessons Details ===');
    const teacher1Lessons = await prisma.lesson.findMany({
      where: { teacherId: 'teacher1' },
      include: {
        subject: { select: { name: true } },
        class: { select: { name: true } }
      }
    });
    console.log('Teacher1 lessons:');
    teacher1Lessons.forEach(l => {
      console.log(`- ${l.name}: ${l.subject?.name} for ${l.class?.name} on ${l.day}`);
      console.log(`  Time: ${l.startTime} -> ${l.endTime}`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugUser();
