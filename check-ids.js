const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkIds() {
  try {
    const classes = await prisma.class.findMany();
    console.log('Class IDs:');
    classes.forEach(c => {
      console.log(`  ${c.id}: ${c.name}`);
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkIds();
