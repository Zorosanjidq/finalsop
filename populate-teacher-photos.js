const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

// Teacher photos from data.ts
const teacherPhotos = [
  "https://images.pexels.com/photos/2888150/pexels-photo-2888150.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/845451/pexels-photo-845451.jpeg?auto=compress&cs=tinysrgb&w=1200", 
  "https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&w=1200",
  "https://images.pexels.com/photos/762080/pexels-photo-762080.jpeg?auto=compress&cs=tinysrgb&w=1200",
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

async function populateTeacherPhotos() {
  try {
    console.log('=== POPULATING TEACHER PHOTOS ===');
    
    // Get all teachers with null images
    const teachersWithoutPhotos = await prisma.teacher.findMany({
      where: { img: null },
      select: { id: true, name: true, surname: true }
    });

    console.log(`Found ${teachersWithoutPhotos.length} teachers without photos`);

    // Update each teacher with a photo
    for (let i = 0; i < teachersWithoutPhotos.length; i++) {
      const teacher = teachersWithoutPhotos[i];
      const photoIndex = i % teacherPhotos.length; // Cycle through photos
      
      await prisma.teacher.update({
        where: { id: teacher.id },
        data: { img: teacherPhotos[photoIndex] }
      });
      
      console.log(`Updated ${teacher.name} ${teacher.surname} with photo`);
    }

    console.log('=== POPULATION COMPLETE ===');
    console.log(`Updated ${teachersWithoutPhotos.length} teachers with professional photos`);

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

populateTeacherPhotos();
