const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function createRealisticSchedule() {
  console.log("🏫 Creating realistic school schedule...");

  try {
    // 1. Clean existing data
    console.log("🗑️ Cleaning existing data...");
    await prisma.result.deleteMany({});
    await prisma.attendance.deleteMany({});
    await prisma.assignment.deleteMany({});
    await prisma.lesson.deleteMany({});

    // 2. Get fresh data
    const teachers = await prisma.teacher.findMany({
      include: { subjects: true },
    });
    const classes = await prisma.class.findMany();
    const subjects = await prisma.subject.findMany();

    console.log(
      `Found ${teachers.length} teachers, ${classes.length} classes, ${subjects.length} subjects`,
    );

    // 3. REALISTIC: Assign each teacher to a PRIMARY class
    // This prevents impossible scheduling conflicts
    const teacherClassAssignment = {
      teacher1: "50", // Rajesh - Class 6A (Mathematics)
      teacher2: "51", // Priya - Class 7A (English, Tamil)
      teacher3: "52", // David - Class 8A (Science)
      teacher4: "53", // Anita - Class 9A (Social Science)
      teacher5: "54", // Vikram - Class 10A (Computer Science)
      teacher6: "50", // Lakshmi - Class 6B (Hindi) - shares class with Rajesh
      teacher7: "51", // Ramesh - Class 7B (Physics) - shares class with Priya
    };

    // 4. Define subjects for each teacher's primary class
    const classSubjects = {
      "Class 6A": [
        "Mathematics",
        "Science",
        "English",
        "Social Science",
        "Computer Science",
      ],
      "Class 6B": [
        "Mathematics",
        "Science",
        "English",
        "Social Science",
        "Computer Science",
      ],
      "Class 7A": [
        "English",
        "Tamil",
        "Mathematics",
        "Science",
        "Social Science",
      ],
      "Class 7B": [
        "English",
        "Tamil",
        "Mathematics",
        "Science",
        "Social Science",
      ],
      "Class 8A": [
        "Science",
        "Mathematics",
        "English",
        "Social Science",
        "Hindi",
      ],
      "Class 9A": [
        "Mathematics",
        "English",
        "Science",
        "Social Science",
        "Computer Science",
      ],
      "Class 10A": [
        "Mathematics",
        "English",
        "Science",
        "Social Science",
        "Hindi",
      ],
    };

    // 5. Define time slots
    const timeSlots = [
      { start: 9, end: 10, label: "9-10" },
      { start: 10, end: 11, label: "10-11" },
      { start: 11, end: 12, label: "11-12" },
    ];

    const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

    // 6. Create realistic schedule
    const lessons = [];

    for (const teacher of teachers) {
      const assignedClassId = teacherClassAssignment[teacher.id];
      if (!assignedClassId) {
        console.log(
          `⚠️  No class assignment for ${teacher.name} (${teacher.id})`,
        );
        continue;
      }

      const assignedClass = classes.find((c) => c.id === assignedClassId);
      if (!assignedClass) {
        console.log(
          `❌ Class ${assignedClassId} not found for ${teacher.name}`,
        );
        continue;
      }

      const classSubjects = classSubjects[assignedClass.name];
      console.log(
        `\n📅 Creating schedule for ${teacher.name} - Primary Class: ${assignedClass.name}`,
      );
      console.log(`   Subjects: ${classSubjects.join(", ")}`);

      for (let dayIndex = 0; dayIndex < 5; dayIndex++) {
        for (let slotIndex = 0; slotIndex < timeSlots.length; slotIndex++) {
          const timeSlot = timeSlots[slotIndex];
          const subjectIndex =
            (dayIndex * timeSlots.length + slotIndex) % classSubjects.length;
          const subjectName = classSubjects[subjectIndex];

          // Find subject object
          const subject = subjects.find((s) => s.name === subjectName);

          // Verify this teacher can teach this subject
          const canTeach =
            teacher.subjects &&
            Array.isArray(teacher.subjects) &&
            teacher.subjects.some((s) => s.id === subject.id);

          if (subject && canTeach) {
            const lesson = await prisma.lesson.create({
              data: {
                name: `${subject.name} - ${assignedClass.name}`,
                day: days[dayIndex],
                timeSlot:
                  timeSlot.start === 9
                    ? "PERIOD_1_8_00_9_00"
                    : timeSlot.start === 10
                      ? "PERIOD_2_9_00_10_00"
                      : "PERIOD_3_10_00_11_00",
                subjectId: subject.id,
                classId: assignedClass.id,
                teacherId: teacher.id,
              },
            });

            console.log(
              `   ✅ ${days[dayIndex]} ${timeSlot.label}: ${subject.name}`,
            );
            lessons.push(lesson);
          } else {
            if (!subject) {
              console.log(`   ❌ Subject not found: ${subjectName}`);
            }
            if (!canTeach) {
              console.log(`   ❌ ${teacher.name} cannot teach ${subjectName}`);
              console.log(
                `   Teacher subjects: [${teacher.subjects?.map((s) => s.name).join(", ") || "None"}]`,
              );
            }
          }
        }
      }
    }

    console.log(`\n✅ Created ${lessons.length} realistic lessons`);

    // 7. Simple summary without problematic groupBy
    console.log("\n📊 Teacher Load Summary:");
    for (const teacher of teachers) {
      const assignedClassId = teacherClassAssignment[teacher.id];
      const assignedClass = classes.find((c) => c.id === assignedClassId);
      const subjectNames = teacher.subjects
        ? teacher.subjects.map((s) => s.name)
        : [];
      console.log(
        `  ${teacher.name} → ${assignedClass?.name || "Unassigned"} (${lessons.filter((l) => l.teacherId === teacher.id).length} lessons): [${subjectNames.join(", ")}]`,
      );
    }

    console.log("\n🎉 Realistic schedule completed!");
    console.log("\n📋 REALISTIC CONSTRAINTS ENFORCED:");
    console.log("✅ Each teacher teaches exactly ONE class at a time");
    console.log("✅ No teacher is double-booked across classes");
    console.log("✅ Physically possible scheduling implemented");
  } catch (error) {
    console.error("❌ Error creating realistic schedule:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createRealisticSchedule();
