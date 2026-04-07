const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkAttendance() {
  try {
    console.log('=== CHECKING ATTENDANCE DATA ===');
    
    // Get all attendance records
    const allAttendance = await prisma.attendance.findMany({
      select: {
        id: true,
        date: true,
        present: true,
        studentId: true,
        student: {
          select: {
            name: true,
            surname: true
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    });
    
    console.log(`Total attendance records: ${allAttendance.length}`);
    console.log('Recent attendance records:');
    allAttendance.slice(0, 10).forEach(record => {
      console.log(`- ${record.date}: ${record.student?.name} ${record.student?.surname} - ${record.present ? 'Present' : 'Absent'}`);
    });
    
    // Get this week's attendance
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const lastMonday = new Date(today);
    lastMonday.setDate(today.getDate() - daysSinceMonday);
    
    console.log(`\n=== THIS WEEK'S ATTENDANCE (since ${lastMonday.toISOString().split('T')[0]}) ===`);
    
    const weekAttendance = await prisma.attendance.findMany({
      where: {
        date: {
          gte: lastMonday,
        },
      },
      select: {
        date: true,
        present: true,
        student: {
          select: {
            name: true,
            surname: true
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    });
    
    console.log(`This week's attendance records: ${weekAttendance.length}`);
    weekAttendance.forEach(record => {
      console.log(`- ${record.date}: ${record.student?.name} ${record.student?.surname} - ${record.present ? 'Present' : 'Absent'}`);
    });
    
  } catch (error) {
    console.error('Error checking attendance:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAttendance();
