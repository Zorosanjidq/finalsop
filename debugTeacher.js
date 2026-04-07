const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkTeacherData() {
  console.log('=== CHECKING TEACHER DATA ===');
  
  // Check all teachers
  const teachers = await prisma.teacher.findMany({
    select: { id: true, name: true, username: true }
  });
  console.log('All teachers:', teachers);
  
  // Check lessons for teacher1
  const teacher1Lessons = await prisma.lesson.findMany({
    where: { teacherId: 'teacher1' },
    include: {
      subject: { select: { name: true } },
      class: { select: { name: true } }
    }
  });
  console.log('Lessons for teacher1:', teacher1Lessons);
  
  // Check all exams
  const exams = await prisma.exam.findMany({
    include: {
      lesson: {
        select: {
          teacherId: true,
          subject: { select: { name: true } },
          class: { select: { name: true } }
        }
      }
    }
  });
  console.log('All exams with lesson details:');
  exams.forEach(exam => {
    console.log(`- ${exam.title} (Teacher: ${exam.lesson?.teacherId}, Subject: ${exam.lesson?.subject?.name})`);
  });
  
  await prisma.$disconnect();
}

checkTeacherData().catch(console.error);
