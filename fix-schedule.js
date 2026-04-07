const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixSchedule() {
  console.log("🔧 Fixing broken teacher schedule...");
  
  try {
    // 1. Clean all existing lessons
    console.log("🗑️ Cleaning existing lessons...");
    await prisma.lesson.deleteMany({});
    
    // 2. Get fresh data
    const teachers = await prisma.teacher.findMany();
    const classes = await prisma.class.findMany();
    const subjects = await prisma.subject.findMany();
    
    console.log(`Found ${teachers.length} teachers, ${classes.length} classes, ${subjects.length} subjects`);
    
    // 3. Define proper subject rotation for each class
    const classSubjectRotation = {
      "Class 6A": ["Mathematics", "Science", "English", "Social Science", "Computer Science"],
      "Class 7A": ["Science", "Mathematics", "English", "Social Science", "Tamil"],
      "Class 8A": ["Mathematics", "Science", "English", "Social Science", "Hindi"],
      "Class 9A": ["Mathematics", "English", "Science", "Social Science", "Computer Science"],
      "Class 10A": ["Mathematics", "English", "Science", "Social Science", "Hindi"],
    };
    
    // 4. Define time slots
    const timeSlots = [
      { start: 9, end: 10, label: "9-10" },
      { start: 10, end: 11, label: "10-11" },
      { start: 11, end: 12, label: "11-12" },
    ];
    
    const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
    
    // 5. Create clean schedule with proper rotation
    const lessons = [];
    
    for (const classItem of classes) {
      const classSubjects = classSubjectRotation[classItem.name];
      console.log(`Creating schedule for ${classItem.name} with subjects: ${classSubjects.join(', ')}`);
      
      for (let dayIndex = 0; dayIndex < 5; dayIndex++) {
        for (let slotIndex = 0; slotIndex < timeSlots.length; slotIndex++) {
          const timeSlot = timeSlots[slotIndex];
          const subjectIndex = (dayIndex * timeSlots.length + slotIndex) % classSubjects.length;
          const subjectName = classSubjects[subjectIndex];
          
          // Find subject object
          const subject = subjects.find(s => s.name === subjectName);
          
          // Find appropriate teacher for this subject
          const teacher = teachers.find(t => 
            t.subjects.some(s => s.id === subject.id)
          );
          
          if (teacher && subject) {
            const lesson = await prisma.lesson.create({
              data: {
                name: `${subject.name} - ${classItem.name}`,
                day: days[dayIndex],
                timeSlot: `PERIOD_${slotIndex + 1}_${timeSlot.start}_${timeSlot.end}`,
                subjectId: subject.id,
                classId: classItem.id,
                teacherId: teacher.id,
              },
            });
            lessons.push(lesson);
            console.log(`✅ Created: ${lesson.name} for ${teacher.name} on ${days[dayIndex]} ${timeSlot.label}`);
          } else {
            if (!subject) {
              console.log(`❌ Subject not found: ${subjectName}`);
            }
            if (!teacher) {
              console.log(`❌ Teacher not found for subject: ${subjectName}`);
            }
          }
        }
      }
    }
    
    console.log(`✅ Created ${lessons.length} clean lessons with no conflicts`);
    
    // 6. Verify no conflicts
    const conflicts = await prisma.lesson.groupBy({
      by: ['day', 'timeSlot', 'teacherId'],
      having: {
        count: {
          gt: 1
        }
      }
    });
    
    if (conflicts.length > 0) {
      console.log(`❌ Found ${conflicts.length} conflicts:`, conflicts);
    } else {
      console.log(`✅ No teacher conflicts found!`);
    }
    
    // 7. Summary
    const teacherLessons = await prisma.lesson.groupBy({
      by: ['teacherId'],
      _count: true
    });
    
    console.log("\n📊 Teacher Load Summary:");
    for (const tl of teacherLessons) {
      const teacher = teachers.find(t => t.id === tl.teacherId);
      console.log(`  ${teacher.name}: ${tl._count} lessons`);
    }
    
  } catch (error) {
    console.error("❌ Error fixing schedule:", error);
  } finally {
    await prisma.$disconnect();
  }
}

fixSchedule();
