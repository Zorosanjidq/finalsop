const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkAllData() {
  try {
    console.log('🔍 Checking all data...');
    
    const grades = await prisma.grade.findMany();
    const classes = await prisma.class.findMany();
    const subjects = await prisma.subject.findMany();
    const teachers = await prisma.teacher.findMany();
    const lessons = await prisma.lesson.findMany();
    const students = await prisma.student.findMany();
    
    console.log(`📚 Grades: ${grades.length}`);
    console.log(`🏫 Classes: ${classes.length}`);
    console.log(`📖 Subjects: ${subjects.length}`);
    console.log(`👨 Teachers: ${teachers.length}`);
    console.log(`📅 Lessons: ${lessons.length}`);
    console.log(`🎓 Students: ${students.length}`);
    
    if (grades.length === 0 || classes.length === 0) {
      console.log('❌ NO DATA FOUND - Database is empty!');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllData();
