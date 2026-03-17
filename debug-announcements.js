const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function debugAnnouncements() {
  try {
    console.log('=== DEBUGGING ANNOUNCEMENTS ===');
    
    // Check if announcements exist
    const announcements = await prisma.announcement.findMany({
      include: { class: true }
    });
    
    console.log('Total announcements found:', announcements.length);
    console.log('Announcements data:', announcements.map(a => ({
      id: a.id,
      title: a.title,
      class: a.class?.name,
      date: a.date
    })));
    
    console.log('=== DEBUG COMPLETE ===');

  } catch (error) {
    console.error('Debug error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugAnnouncements();
