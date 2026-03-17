const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function debugEventPage() {
  try {
    console.log('=== DEBUGGING EVENT PAGE ===');
    
    // Check if events exist
    const events = await prisma.event.findMany({
      include: { class: true }
    });
    
    console.log('Total events found:', events.length);
    console.log('Events data:', events.map(e => ({
      id: e.id,
      title: e.title,
      class: e.class?.name,
      startTime: e.startTime,
      endTime: e.endTime
    })));
    
    // Check role logic simulation
    console.log('Role check simulation:');
    console.log('  role === "admin":', 'admin' === 'admin', '→', 'admin' === 'admin' ? true : false);
    console.log('  FormContainer should render:', 'admin' === 'admin' ? true : false);
    
    console.log('=== DEBUG COMPLETE ===');

  } catch (error) {
    console.error('Debug error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugEventPage();
