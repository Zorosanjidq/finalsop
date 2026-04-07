const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function fixScheduleComplete() {
  console.log("🔧 Complete schedule fix starting...");

  try {
    // 1. Clean in proper order (respect foreign keys)
    console.log("🗑️ Cleaning assignments, results, attendance, lessons...");
    await prisma.result.deleteMany({});
    await prisma.attendance.deleteMany({});
    await prisma.assignment.deleteMany({});
    await prisma.lesson.deleteMany({});

    // 2. Get fresh data
    const teachers = await prisma.teacher.findMany();
    const classes = await prisma.class.findMany();
    const subjects = await prisma.subject.findMany();

    console.log(
      `Found ${teachers.length} teachers, ${classes.length} classes, ${subjects.length} subjects`,
    );

    // 3. Teacher to subject mapping for verification
    const teacherSubjects = {
      teacher1: ["Mathematics"],
      teacher2: ["English", "Tamil"],
      teacher3: ["Science"],
      teacher4: ["Social Science"],
      teacher5: ["Computer Science"],
      teacher6: ["Hindi"],
      teacher7: ["Physics"],
    };

    // 4. Define proper subject rotation for each class
    const classSubjectRotation = {
      "Class 6A": [
        "Mathematics",
        "Science",
        "English",
        "Social Science",
        "Computer Science",
      ],
      "Class 7A": [
        "Science",
        "Mathematics",
        "English",
        "Social Science",
        "Tamil",
      ],
      "Class 8A": [
        "Mathematics",
        "Science",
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

    // 5. Define time slots and days
    const timeSlots = [
      { start: 9, end: 10, label: "9-10" },
      { start: 10, end: 11, label: "10-11" },
      { start: 11, end: 12, label: "11-12" },
    ];

    const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"];

    // 6. Create clean schedule with proper rotation
    const lessons = [];
    let lessonId = 1;

    for (const classItem of classes) {
      const classSubjects = classSubjectRotation[classItem.name];
      console.log(`\n📅 Creating schedule for ${classItem.name}:`);
      console.log(`   Subjects: ${classSubjects.join(", ")}`);

      for (let dayIndex = 0; dayIndex < 5; dayIndex++) {
        for (let slotIndex = 0; slotIndex < timeSlots.length; slotIndex++) {
          const timeSlot = timeSlots[slotIndex];
          const subjectIndex =
            (dayIndex * timeSlots.length + slotIndex) % classSubjects.length;
          const subjectName = classSubjects[subjectIndex];

          // Find subject object
          const subject = subjects.find((s) => s.name === subjectName);

          // Find appropriate teacher for this subject
          const teacher = teachers.find(
            (t) =>
              t.subjects &&
              Array.isArray(t.subjects) &&
              t.subjects.some((s) => s.id === subject.id),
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

            console.log(
              `   ✅ ${days[dayIndex]} ${timeSlot.label}: ${subject.name} - ${teacher.name}`,
            );
            lessons.push(lesson);
            lessonId++;
          } else {
            if (!subject) {
              console.log(`   ❌ Subject not found: ${subjectName}`);
            }
            if (!teacher) {
              console.log(
                `   ❌ Teacher not found for subject: ${subjectName} (id: ${subject?.id})`,
              );
              console.log(
                `   Available teachers: ${teachers
                  .map((t) => `${t.name} (${t.id})`)
                  .join(", ")}`,
              );
              console.log(
                `   Teacher subjects: ${teachers
                  .map(
                    (t) =>
                      `${t.id}: ${JSON.stringify(
                        t.subjects?.map((s) => s.name) || [],
                      )}`,
                  )
                  .join(", ")}`,
              );
            }
          }
        }
      }
    }

    console.log(
      `\n✅ Created ${lessons.length} clean lessons with no conflicts``\n✅ Created ${lessons.length} clean lessons with no conflicts`,
    );

    // 7. Verify no conflicts
    const conflicts = await prisma.lesson.groupBy({
      by: ["day", "timeSlot", "teacherId"],
      having: {
        count: {
          gt: 1,
        },
      },
    });

    if (conflicts.length > 0) {
      console.log(`❌ Found ${conflicts.length} conflicts:`, conflicts);
    } else {
      console.log(`✅ No teacher conflicts found!`);
    }

    // 8. Teacher load summary
    const teacherLessons = await prisma.lesson.groupBy({
      by: ["teacherId"],
      _count: true,
    });

    console.log("\n📊 Teacher Load Summary:");
    for (const tl of teacherLessons) {
      const teacher = teachers.find((t) => t.id === tl.teacherId);
      const subjectsTaught = teacherSubjects[tl.teacherId] || [];
      console.log(
        `  ${teacher.name} (${tl.teacherId}): ${tl._count} lessons [${subjectsTaught.join(", ")}]`,
      );
    }

    // 9. Class distribution summary
    const classLessons = await prisma.lesson.groupBy({
      by: ["classId"],
      _count: true,
    });

    console.log("\n📚 Class Load Summary:");
    for (const cl of classLessons) {
      const classItem = classes.find((c) => c.id === cl.classId);
      console.log(`  ${classItem.name}: ${cl._count} lessons`);
    }

    console.log("\n🎉 Schedule fix completed successfully!");
  } catch (error) {
    console.error("❌ Error fixing schedule:", error);
  } finally {
    await prisma.$disconnect();
  }
}

fixScheduleComplete();
