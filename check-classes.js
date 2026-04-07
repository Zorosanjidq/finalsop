const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkClasses() {
  try {
    const classes = await prisma.class.findMany();
    console.log('Available classes:');
    classes.forEach(c => {
      console.log(`  ${c.id}: ${c.name}`);
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkClasses();
