const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

// Student photos from data.ts
const studentPhotos = [
  "https://images.pexels.com/photos/20787/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/762080/pexels-photo-762080.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/837140/pexels-photo-837140.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/428361/pexels-photo-428361.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/1680172/pexels-photo-1680172.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/466910/pexels-photo-466910.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=1200"
];

async function populateStudentPhotos() {
  try {
    console.log('=== POPULATING STUDENT PHOTOS ===');
    
    // Get all students with null images
    const studentsWithoutPhotos = await prisma.student.findMany({
      where: { img: null },
      select: { id: true, name: true, surname: true }
    });

    console.log(`Found ${studentsWithoutPhotos.length} students without photos`);

    // Update each student with a photo
    for (let i = 0; i < studentsWithoutPhotos.length; i++) {
      const student = studentsWithoutPhotos[i];
      const photoIndex = i % studentPhotos.length; // Cycle through photos
      
      await prisma.student.update({
        where: { id: student.id },
        data: { img: studentPhotos[photoIndex] }
      });
      
      console.log(`Updated ${student.name} ${student.surname} with photo`);
    }

    console.log('=== POPULATION COMPLETE ===');
    console.log(`Updated ${studentsWithoutPhotos.length} students with professional photos`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

populateStudentPhotos();
