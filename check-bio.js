const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function checkTeacherBio() {
  try {
    console.log('=== CHECKING TEACHER BIO FIELD ===');
    
    // Get Madhu Prasanth (the one we updated)
    const teacher = await prisma.teacher.findUnique({
      where: { id: 'user_39eqL8aQ0FQrIRNj1PK1yI5Jsky' },
      select: { id: true, name: true, surname: true, bio: true }
    });

    if (teacher) {
      console.log('Teacher found:');
      console.log('  ID:', teacher.id);
      console.log('  Name:', teacher.name + ' ' + teacher.surname);
      console.log('  Bio:', teacher.bio);
      console.log('  Bio Type:', typeof teacher.bio);
      console.log('  Has Bio:', !!teacher.bio);
    } else {
      console.log('Teacher not found');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkTeacherBio();
