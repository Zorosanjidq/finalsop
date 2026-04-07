// Debug script to check teacher data in database
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

async function checkTeacherData() {
  try {
    console.log("=== CHECKING TEACHER DATA IN DATABASE ===");

    // Get all teachers with their lesson counts
    const teachers = await prisma.teacher.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        surname: true,
        _count: {
          select: {
            lessons: true,
          },
        },
      },
    });

    console.log(`Found ${teachers.length} teachers in database:`);
    teachers.forEach((teacher, index) => {
      console.log(`\nTeacher ${index + 1}:`);
      console.log(`  ID: ${teacher.id}`);
      console.log(`  Username: ${teacher.username}`);
      console.log(`  Name: ${teacher.name} ${teacher.surname}`);
      console.log(`  Number of Lessons: ${teacher._count.lessons}`);
    });

    console.log("\n=== SAMPLE LESSONS ===");
    // Get sample lessons to see teacher assignments
    const lessons = await prisma.lesson.findMany({
      take: 10,
      select: {
        id: true,
        name: true,
        day: true,
        timeSlot: true,
        teacherId: true,
        teacher: {
          select: {
            name: true,
            username: true,
            id: true,
          },
        },
        subject: {
          select: {
            name: true,
          },
        },
        class: {
          select: {
            name: true,
          },
        },
      },
    });

    lessons.forEach((lesson, index) => {
      console.log(`\nLesson ${index + 1}:`);
      console.log(`  ID: ${lesson.id}`);
      console.log(`  Name: ${lesson.name}`);
      console.log(`  Day: ${lesson.day}`);
      console.log(`  Time: ${lesson.timeSlot}`);
      console.log(`  Teacher ID: ${lesson.teacherId}`);
      console.log(
        `  Teacher: ${lesson.teacher.name} (${lesson.teacher.username})`,
      );
      console.log(`  Subject: ${lesson.subject.name}`);
      console.log(`  Class: ${lesson.class.name}`);
    });
  } catch (error) {
    console.error("Error checking teacher data:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkTeacherData();
