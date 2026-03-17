const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function checkEvents() {
  try {
    console.log('=== CHECKING EVENTS ===');
    
    const events = await prisma.event.findMany({
      include: {
        class: true
      }
    });

    console.log(`Total events: ${events.length}`);
    
    if (events.length > 0) {
      events.forEach((event, index) => {
        console.log(`Event ${index + 1}:`);
        console.log('  ID:', event.id);
        console.log('  Title:', event.title);
        console.log('  Description:', event.description);
        console.log('  Start:', event.startTime);
        console.log('  End:', event.endTime);
        console.log('  Class:', event.class?.name || 'No class');
        console.log('---');
      });
    } else {
      console.log('No events found in database');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkEvents();
