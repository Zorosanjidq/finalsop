// Debug script to check teacher data in database
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function checkTeacherImages() {
  try {
    console.log('=== CHECKING TEACHER IMAGES IN DATABASE ===');
    
    // Get all teachers
    const teachers = await prisma.teacher.findMany({
      include: {
        subjects: true,
        classes: true,
      },
    });

    console.log(`Found ${teachers.length} teachers in database`);

    // Check each teacher's img field
    teachers.forEach((teacher, index) => {
      console.log(`\nTeacher ${index + 1}:`);
      console.log(`  ID: ${teacher.id}`);
      console.log(`  Name: ${teacher.name} ${teacher.surname}`);
      console.log(`  Image URL: ${teacher.img}`);
      console.log(`  Image Type: ${typeof teacher.img}`);
      console.log(`  Has Image: ${!!teacher.img}`);
    });

    // Check if any have images
    const teachersWithImages = teachers.filter(t => t.img);
    const teachersWithoutImages = teachers.filter(t => !t.img);

    console.log(`\n=== SUMMARY ===`);
    console.log(`Teachers with images: ${teachersWithImages.length}`);
    console.log(`Teachers without images: ${teachersWithoutImages.length}`);
    console.log(`Teachers with placeholder: ${teachers.filter(t => t.img === '/noAvatar.png').length}`);

  } catch (error) {
    console.error('Error checking teacher images:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkTeacherImages();
