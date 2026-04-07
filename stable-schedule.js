const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function createStableSchedule() {
  console.log("🎓 Creating STABLE schedule with FIXED IDs...");

  try {
    // 1. Clean in proper order (respect foreign key constraints)
    console.log("🗑️ Cleaning existing data...");
    await prisma.result.deleteMany({});
    await prisma.attendance.deleteMany({});
    await prisma.assignment.deleteMany({});
    await prisma.lesson.deleteMany({});
    await prisma.student.deleteMany({}); // Delete students first
    await prisma.class.deleteMany({}); // Then classes
    await prisma.teacher.deleteMany({}); // Then teachers
    await prisma.subject.deleteMany({}); // Then subjects
    await prisma.grade.deleteMany({}); // Then grades

    // 2. Create FIXED data with stable IDs
    console.log("📋 Creating stable data structure...");

    // FIXED GRADES (IDs 1-5)
    const grades = await Promise.all([
      prisma.grade.create({ data: { level: 6 } }),
      prisma.grade.create({ data: { level: 7 } }),
      prisma.grade.create({ data: { level: 8 } }),
      prisma.grade.create({ data: { level: 9 } }),
      prisma.grade.create({ data: { level: 10 } }),
    ]);

    // FIXED SUBJECTS second (needed by teachers)
    const subjects = await Promise.all([
      prisma.subject.create({ data: { id: 71, name: "Mathematics" } }),
      prisma.subject.create({ data: { id: 69, name: "Science" } }),
      prisma.subject.create({ data: { id: 68, name: "English" } }),
      prisma.subject.create({ data: { id: 73, name: "Social Science" } }),
      prisma.subject.create({ data: { id: 72, name: "Computer Science" } }),
      prisma.subject.create({ data: { id: 74, name: "Hindi" } }),
      prisma.subject.create({ data: { id: 70, name: "Tamil" } }),
    ]);

    // FIXED TEACHERS third (needed by subjects and classes)
    const teachers = await Promise.all([
      prisma.teacher.create({
        data: {
          id: "teacher1",
          username: "rajesh.sharma",
          name: "Rajesh",
          surname: "Sharma",
          email: "rajesh.sharma@school.edu",
          phone: "+91-9876543210",
          address: "123 Gandhi Nagar, Chennai",
          bio: "Experienced Mathematics teacher with 15 years of teaching experience",
          bloodType: "B+",
          subjects: {
            create: {
              data: [
                { subjectId: 71, name: "Mathematics" }
              ]
            }
          }
          subjects: {
            create: {
              data: [{ subjectId: 71, name: "Mathematics" }],
        },
      }),
      prisma.teacher.create({
        data: {
          id: "teacher2",
          username: "priya.natarajan",
          name: "Priya",
          surname: "Natarajan",
          email: "priya.natarajan@school.edu",
          phone: "+91-9876543211",
          address: "456 Nehru Street, Bangalore",
          bio: "Language enthusiast specializing in English Literature and Tamil language",
          bloodType: "B+",
          subjects: {
            create: {
              data: [
                { subjectId: 68, name: "English" },
                { subjectId: 70, name: "Tamil" }
              ]
            }
          }
        }
      }),
      prisma.teacher.create({
        data: {
          id: "teacher3",
          username: "david.joseph",
          name: "David",
          surname: "Joseph",
          email: "david.joseph@school.edu",
          phone: "+91-9876543212",
          address: "789 MG Road, Hyderabad",
          bio: "Science teacher with passion for experimentation",
          bloodType: "A+",
          subjects: {
            create: {
              data: [
                { subjectId: 69, name: "Science" }
              ]
            }
          }
        }
      }),
      prisma.teacher.create({
        data: {
          id: "teacher4",
          username: "anita.reddy",
          name: "Anita",
          surname: "Reddy",
          email: "anita.reddy@school.edu",
          phone: "+91-9876543213",
          address: "200 Brigade Road, Bangalore",
          bio: "Social Science educator focused on student development",
          bloodType: "O+",
          subjects: {
            create: {
              data: [
                { subjectId: 73, name: "Social Science" }
              ]
            }
          }
        }
      }),
      prisma.teacher.create({
        data: {
          id: "teacher5",
          username: "vikram.patel",
          name: "Vikram",
          surname: "Patel",
          email: "vikram.patel@school.edu",
          phone: "+91-9876543214",
          address: "100 Park Street, Mumbai",
          bio: "Computer Science teacher with industry experience",
          bloodType: "A+",
          subjects: {
            create: {
              data: [
                { subjectId: 72, name: "Computer Science" }
              ]
            }
          }
        }
      }),
      prisma.teacher.create({
        data: {
          id: "teacher6",
          username: "lakshmi.kumar",
          name: "Lakshmi",
          surname: "Kumar",
          email: "lakshmi.kumar@school.edu",
          phone: "+91-9876543215",
          address: "300 Charminar Street, Kolkata",
          bio: "Hindi language teacher with cultural knowledge",
          bloodType: "O+",
          subjects: {
            create: {
              data: [
                { subjectId: 74, name: "Hindi" }
              ]
            }
          }
        }
      }),
      prisma.teacher.create({
        data: {
          id: "teacher7",
          username: "ramesh.singh",
          name: "Ramesh",
          surname: "Singh",
          email: "ramesh.singh@school.edu",
          phone: "+91-9876543216",
          address: "500 Park Street, Kolkata",
          bio: "Physics teacher with research background",
          bloodType: "A+",
          subjects: {
            create: {
              data: [
                { subjectId: 69, name: "Science" }
              ]
            }
          }
        }
      }),
    ]);

    // FIXED CLASSES last (depends on grades and teachers)
    const classes = await Promise.all([
      prisma.class.create({
        data: { id: 50, name: "Class 6A", capacity: 40, gradeId: 1 },
      }),
      prisma.class.create({
        data: { id: 51, name: "Class 7A", capacity: 40, gradeId: 2 },
      }),
      prisma.class.create({
        data: { id: 52, name: "Class 8A", capacity: 40, gradeId: 3 },
      }),
      prisma.class.create({
        data: { id: 53, name: "Class 9A", capacity: 40, gradeId: 4 },
      }),
      prisma.class.create({
        data: { id: 54, name: "Class 10A", capacity: 40, gradeId: 5 },
      }),
    ]);

    console.log(
      `✅ Created stable structure: ${grades.length} grades, ${classes.length} classes, ${subjects.length} subjects, ${teachers.length} teachers`,
    );

    // 3. Teacher-Class Assignment Schedule
    const teacherAssignments = {
      teacher1: {
        classId: 50,
        className: "Class 6A",
        subjects: ["Mathematics"],
      },
      teacher2: {
        classId: 51,
        className: "Class 7A",
        subjects: ["English", "Tamil"],
      },
      teacher3: { classId: 52, className: "Class 8A", subjects: ["Science"] },
      teacher4: {
        classId: 53,
        className: "Class 9A",
        subjects: ["Social Science"],
      },
      teacher5: {
        classId: 54,
        className: "Class 10A",
        subjects: ["Computer Science"],
      },
    };

    // 4. Create schedule
    const timeSlots = [
      { start: 9, end: 10, label: "9-10" },
      { start: 10, end: 11, label: "10-11" },
      { start: 11, end: 12, label: "11-12" },
    ];

    const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];
    const lessons = [];

    for (const teacher of teachers) {
      const assignment = teacherAssignments[teacher.id];
      if (!assignment) continue;

      const assignedClass = classes.find((c) => c.id === assignment.classId);
      if (!assignedClass) continue;

      console.log(`\n📅 ${teacher.name} → ${assignment.className}`);

      for (let dayIndex = 0; dayIndex < 5; dayIndex++) {
        for (let slotIndex = 0; slotIndex < timeSlots.length; slotIndex++) {
          const timeSlot = timeSlots[slotIndex];
          const subjectIndex =
            (dayIndex * timeSlots.length + slotIndex) %
            assignment.subjects.length;
          const subjectName = assignment.subjects[subjectIndex];

          const subject = subjects.find((s) => s.name === subjectName);
          if (!subject) continue;

          const lesson = await prisma.lesson.create({
            data: {
              name: `${subjectName} - ${assignment.className}`,
              day: days[dayIndex],
              timeSlot:
                timeSlot.start === 9
                  ? "PERIOD_1_8_00_9_00"
                  : timeSlot.start === 10
                    ? "PERIOD_2_9_00_10_00"
                    : "PERIOD_3_10_00_11_00",
              subjectId: subject.id,
              classId: assignment.classId,
              teacherId: teacher.id,
            },
          });

          console.log(
            `   ✅ ${days[dayIndex]} ${timeSlot.label}: ${subjectName}`,
          );
          lessons.push(lesson);
        }
      }
    }

    console.log(`\n✅ Created ${lessons.length} lessons with STABLE IDs`);

    // 5. Create sample students for testing
    const sampleStudents = [];
    for (let i = 1; i <= 10; i++) {
      const studentClass = classes[i % classes.length];
      await prisma.student.create({
        data: {
          id: `student${i}`,
          name: `Student ${i}`,
          surname: `Test${i}`,
          classId: studentClass.id,
        },
      });
      sampleStudents.push(`student${i}`);
    }

    console.log(`✅ Created ${sampleStudents.length} sample students`);
    console.log("\n🎉 STABLE schedule completed!");
    console.log("\n📋 STABLE SYSTEM BENEFITS:");
    console.log("✅ Fixed IDs prevent relationship breaks");
    console.log("✅ Teacher-class assignments work correctly");
    console.log("✅ Schedule remains consistent across restarts");
    console.log("✅ Classes: 50-54, Teachers: teacher1-teacher7");
    console.log("✅ Subjects: 71-77 with stable mappings");
  } catch (error) {
    console.error("❌ Error creating stable schedule:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createStableSchedule();
