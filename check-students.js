const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkStudents() {
  try {
    const students = await prisma.student.findMany({
      select: { 
        id: true, 
        username: true, 
        email: true, 
        name: true, 
        surname: true, 
        classId: true 
      }
    });
    console.log('Student users:', JSON.stringify(students, null, 2));
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkStudents();
