// Debug script to check Clerk user vs database teacher mapping
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUserMapping() {
  try {
    console.log('=== CHECKING USER MAPPING ===');
    
    // Get all teachers
    const teachers = await prisma.teacher.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        surname: true,
        _count: {
          select: {
            lessons: true
          }
        }
      },
    });

    console.log('Available teachers in database:');
    teachers.forEach((teacher) => {
      console.log(`  ${teacher.id} - ${teacher.name} ${teacher.surname} (${teacher.username}) - ${teacher._count.lessons} lessons`);
    });

    console.log('\n=== POTENTIAL ISSUE ===');
    console.log('The issue is likely that the Clerk userId (from auth()) does not match the teacherId in the database.');
    console.log('Clerk userIds are typically long random strings, while database teacherIds are like "teacher1", "teacher2", etc.');
    console.log('\nPossible solutions:');
    console.log('1. Create a mapping between Clerk userId and database teacherId');
    console.log('2. Update the database teacherId to match Clerk userId');
    console.log('3. Add a clerkUserId field to the Teacher model');

  } catch (error) {
    console.error('Error checking user mapping:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUserMapping();
