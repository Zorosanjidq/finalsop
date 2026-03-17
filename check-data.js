const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkData() {
  console.log('Checking existing data...');
  
  const classes = await prisma.class.findMany();
  console.log('Classes found:', classes.length);
  
  const announcements = await prisma.announcement.findMany();
  console.log('Announcements found:', announcements.length);
  
  const events = await prisma.event.findMany();
  console.log('Events found:', events.length);
  
  if (classes.length === 0) {
    console.log('Creating some classes first...');
    await prisma.class.createMany({
      data: [
        { name: "Grade 10 A", capacity: 30 },
        { name: "Grade 10 B", capacity: 30 },
        { name: "Grade 11 A", capacity: 25 },
      ],
    });
    console.log('Classes created!');
  }
  
  await prisma.$disconnect();
}

checkData();
