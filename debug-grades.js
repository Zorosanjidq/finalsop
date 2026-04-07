const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugGrades() {
  try {
    const grades = await prisma.grade.findMany();
    console.log('Grade IDs after creation:');
    grades.forEach(g => {
      console.log(`  ${g.id}: level ${g.level}`);
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugGrades();
