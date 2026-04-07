const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkSchema() {
  try {
    const teacherWithSubjects = await prisma.teacher.findFirst({
      where: { id: 'teacher1' },
      include: { subjects: true }
    });
    console.log('Teacher with subjects:', JSON.stringify(teacherWithSubjects, null, 2));
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSchema();
