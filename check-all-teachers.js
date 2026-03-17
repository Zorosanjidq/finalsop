const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function checkAllTeachers() {
  try {
    console.log('=== ALL TEACHERS IMAGE STATUS ===');
    
    const teachers = await prisma.teacher.findMany({
      select: { id: true, name: true, surname: true, img: true }
    });

    console.log('Total teachers:', teachers.length);
    
    teachers.forEach((teacher, index) => {
      console.log(`Teacher ${index + 1}: ${teacher.name} ${teacher.surname}`);
      console.log('  Image URL:', teacher.img);
      console.log('  Has Image:', !!teacher.img);
      console.log('  Image Type:', typeof teacher.img);
      console.log('---');
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllTeachers();
