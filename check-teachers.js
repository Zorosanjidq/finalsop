const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkTeachers() {
  try {
    const teachers = await prisma.teacher.findMany();
    console.log('Teacher structure:');
    teachers.forEach(t => {
      console.log(`  ${t.id}: subjects = ${JSON.stringify(t.subjects)}`);
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkTeachers();
