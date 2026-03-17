const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function checkAssignments() {
  try {
    console.log('=== CHECKING ASSIGNMENTS ===');
    
    const assignments = await prisma.assignment.findMany({
      include: {
        lesson: {
          include: {
            subject: true,
            teacher: true,
            class: true
          }
        }
      }
    });

    console.log(`Total assignments: ${assignments.length}`);
    
    if (assignments.length > 0) {
      assignments.forEach((assignment, index) => {
        console.log(`Assignment ${index + 1}:`);
        console.log('  ID:', assignment.id);
        console.log('  Due Date:', assignment.dueDate);
        console.log('  Subject:', assignment.lesson?.subject?.name || 'No subject');
        console.log('  Teacher:', assignment.lesson?.teacher ? `${assignment.lesson.teacher.name} ${assignment.lesson.teacher.surname}` : 'No teacher');
        console.log('  Class:', assignment.lesson?.class?.name || 'No class');
        console.log('---');
      });
    } else {
      console.log('No assignments found in database');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAssignments();
