import { PrismaClient, UserSex, Day, TimeSlot } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // Clean existing data
  console.log("🧹 Cleaning existing data...");
  await prisma.result.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.exam.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.event.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.parent.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.class.deleteMany();
  await prisma.grade.deleteMany();
  await prisma.admin.deleteMany();

  // ADMIN
  console.log("👤 Creating admin...");
  await prisma.admin.create({
    data: {
      id: "admin1",
      username: "admin1",
    },
  });

  // GRADES (6th to 10th)
  console.log("📚 Creating grades...");
  const grades = [];
  for (let i = 6; i <= 10; i++) {
    const grade = await prisma.grade.create({
      data: {
        level: i,
      },
    });
    grades.push(grade);
  }
  console.log(`✅ Created ${grades.length} grades`);

  // CLASSES (Class 6A to Class 10A)
  console.log("🏫 Creating classes...");
  const classes = [];
  for (let i = 0; i < grades.length; i++) {
    const classData = await prisma.class.create({
      data: {
        name: `Class ${grades[i].level}A`,
        capacity: 40,
        gradeId: grades[i].id,
      },
    });
    classes.push(classData);
  }
  console.log(`✅ Created ${classes.length} classes`);

  // SUBJECTS
  console.log("📖 Creating subjects...");
  const subjects = await Promise.all([
    prisma.subject.create({ data: { name: "Mathematics" } }),
    prisma.subject.create({ data: { name: "Science" } }),
    prisma.subject.create({ data: { name: "English" } }),
    prisma.subject.create({ data: { name: "Social Science" } }),
    prisma.subject.create({ data: { name: "Computer Science" } }),
    prisma.subject.create({ data: { name: "Tamil" } }),
    prisma.subject.create({ data: { name: "Hindi" } }),
  ]);
  console.log(`✅ Created ${subjects.length} subjects`);

  // TEACHERS with Indian names and subject specialization
  console.log("👨‍🏫 Creating teachers...");
  const teacherData = [
    {
      id: "teacher1",
      username: "rajesh.sharma",
      name: "Rajesh",
      surname: "Sharma",
      email: "rajesh.sharma@school.edu",
      phone: "+91-9876543210",
      address: "123 Gandhi Nagar, Chennai",
      bloodType: "B+",
      sex: UserSex.MALE,
      bio: "Experienced Mathematics teacher with 15 years of teaching experience",
      birthday: new Date("1980-03-15"),
      subjectIds: [subjects[0].id], // Mathematics
    },
    {
      id: "teacher2",
      username: "priya.natarajan",
      name: "Priya",
      surname: "Natarajan",
      email: "priya.natarajan@school.edu",
      phone: "+91-9876543211",
      address: "456 Nehru Street, Bangalore",
      bloodType: "O+",
      sex: UserSex.FEMALE,
      bio: "Language enthusiast specializing in English Literature and Tamil language",
      birthday: new Date("1985-07-22"),
      subjectIds: [subjects[2].id, subjects[4].id], // English, Tamil
    },
    {
      id: "teacher3",
      username: "david.joseph",
      name: "David",
      surname: "Joseph",
      email: "david.joseph@school.edu",
      phone: "+91-9876543212",
      address: "789 MG Road, Hyderabad",
      bloodType: "A+",
      sex: UserSex.MALE,
      bio: "Literature expert with focus on creative writing",
      birthday: new Date("1982-11-08"),
      subjectIds: [subjects[2].id], // English
    },
    {
      id: "teacher4",
      username: "anita.reddy",
      name: "Anita",
      surname: "Reddy",
      email: "anita.reddy@school.edu",
      phone: "+91-9876543213",
      address: "321 CM Road, Delhi",
      bloodType: "AB+",
      sex: UserSex.FEMALE,
      bio: "History and Geography specialist",
      birthday: new Date("1988-05-30"),
      subjectIds: [subjects[3].id], // Social Science
    },
    {
      id: "teacher5",
      username: "vikram.patel",
      name: "Vikram",
      surname: "Patel",
      email: "vikram.patel@school.edu",
      phone: "+91-9876543214",
      address: "654 Tech Park, Pune",
      bloodType: "A-",
      sex: UserSex.MALE,
      bio: "Programming and technology enthusiast",
      birthday: new Date("1990-09-12"),
      subjectIds: [subjects[4].id], // Computer Science
    },
    {
      id: "teacher6",
      username: "lakshmi.kumar",
      name: "Lakshmi",
      surname: "Kumar",
      email: "lakshmi.kumar@school.edu",
      phone: "+91-9876543215",
      address: "987 Temple Street, Madurai",
      bloodType: "B-",
      sex: UserSex.FEMALE,
      bio: "Tamil language and literature expert",
      birthday: new Date("1986-02-28"),
      subjectIds: [subjects[5].id], // Tamil
    },
    {
      id: "teacher7",
      username: "ramesh.singh",
      name: "Ramesh",
      surname: "Singh",
      email: "ramesh.singh@school.edu",
      phone: "+91-9876543216",
      address: "147 North Avenue, Lucknow",
      bloodType: "O-",
      sex: UserSex.MALE,
      bio: "Hindi language specialist",
      birthday: new Date("1984-08-17"),
      subjectIds: [subjects[6].id], // Hindi
    },
  ];

  const teachers = [];
  for (const teacher of teacherData) {
    const createdTeacher = await prisma.teacher.create({
      data: {
        id: teacher.id,
        username: teacher.username,
        name: teacher.name,
        surname: teacher.surname,
        email: teacher.email,
        phone: teacher.phone,
        address: teacher.address,
        bloodType: teacher.bloodType,
        sex: teacher.sex,
        bio: teacher.bio,
        birthday: teacher.birthday,
        subjects: {
          connect: teacher.subjectIds.map(id => ({ id })),
        },
      },
      include: { subjects: true },
    });
    teachers.push(createdTeacher);
  }
  console.log(`✅ Created ${teachers.length} teachers`);

  // PARENTS
  console.log("👪 Creating parents...");
  const parentData = [
    {
      id: "parent1",
      username: "parent1",
      name: "Srinivasan",
      surname: "Rao",
      email: "srinivasan.rao@email.com",
      phone: "+91-9876543201",
      address: "100 Anna Salai, Chennai",
    },
    {
      id: "parent2",
      username: "parent2",
      name: "Meena",
      surname: "Kumar",
      email: "meena.kumar@email.com",
      phone: "+91-9876543202",
      address: "200 Brigade Road, Bangalore",
    },
    {
      id: "parent3",
      username: "parent3",
      name: "Ahmed",
      surname: "Khan",
      email: "ahmed.khan@email.com",
      phone: "+91-9876543203",
      address: "300 Charminar, Hyderabad",
    },
    {
      id: "parent4",
      username: "parent4",
      name: "Geeta",
      surname: "Sharma",
      email: "geeta.sharma@email.com",
      phone: "+91-9876543204",
      address: "400 Connaught Place, Delhi",
    },
    {
      id: "parent5",
      username: "parent5",
      name: "Rajendra",
      surname: "Prasad",
      email: "rajendra.prasad@email.com",
      phone: "+91-9876543205",
      address: "500 Park Street, Kolkata",
    },
  ];

  const parents = await Promise.all(
    parentData.map(parent =>
      prisma.parent.create({ data: parent })
    )
  );
  console.log(`✅ Created ${parents.length} parents`);

  // STUDENTS with Indian names
  console.log("🎓 Creating students...");
  const studentNames = [
    { name: "Arjun", surname: "Reddy", sex: UserSex.MALE },
    { name: "Priya", surname: "Sharma", sex: UserSex.FEMALE },
    { name: "Rahul", surname: "Kumar", sex: UserSex.MALE },
    { name: "Anjali", surname: "Patel", sex: UserSex.FEMALE },
    { name: "Vikram", surname: "Singh", sex: UserSex.MALE },
    { name: "Deepa", surname: "Nair", sex: UserSex.FEMALE },
    { name: "Karthik", surname: "Iyer", sex: UserSex.MALE },
    { name: "Meera", surname: "Joshi", sex: UserSex.FEMALE },
    { name: "Amit", surname: "Shah", sex: UserSex.MALE },
    { name: "Sneha", surname: "Gupta", sex: UserSex.FEMALE },
    { name: "Rohit", surname: "Verma", sex: UserSex.MALE },
    { name: "Kavita", surname: "Mishra", sex: UserSex.FEMALE },
    { name: "Sanjay", surname: "Chopra", sex: UserSex.MALE },
    { name: "Pooja", surname: "Agarwal", sex: UserSex.FEMALE },
    { name: "Manoj", surname: "Bansal", sex: UserSex.MALE },
    { name: "Divya", surname: "Malhotra", sex: UserSex.FEMALE },
    { name: "Vivek", surname: "Khanna", sex: UserSex.MALE },
    { name: "Neha", surname: "Sood", sex: UserSex.FEMALE },
    { name: "Aakash", surname: "Pillai", sex: UserSex.MALE },
    { name: "Swati", surname: "Menon", sex: UserSex.FEMALE },
    { name: "Harish", surname: "Rao", sex: UserSex.MALE },
    { name: "Rashmi", surname: "Desai", sex: UserSex.FEMALE },
    { name: "Praveen", surname: "Kulkarni", sex: UserSex.MALE },
    { name: "Anita", surname: "Chatterjee", sex: UserSex.FEMALE },
    { name: "Mohan", surname: "Naidu", sex: UserSex.MALE },
    { name: "Lakshmi", surname: "Gopal", sex: UserSex.FEMALE },
    { name: "Suresh", surname: "Bhatia", sex: UserSex.MALE },
    { name: "Rekha", surname: "Sethi", sex: UserSex.FEMALE },
    { name: "Naveen", surname: "Thakur", sex: UserSex.MALE },
    { name: "Shweta", surname: "Kapoor", sex: UserSex.FEMALE },
    { name: "Rajesh", surname: "Dixit", sex: UserSex.MALE },
    { name: "Madhuri", surname: "Yadav", sex: UserSex.FEMALE },
    { name: "Vinod", surname: "Jain", sex: UserSex.MALE },
    { name: "Priti", surname: "Chauhan", sex: UserSex.FEMALE },
    { name: "Anand", surname: "Mehta", sex: UserSex.MALE },
    { name: "Kiran", surname: "Tiwari", sex: UserSex.FEMALE },
    { name: "Gopal", surname: "Reddy", sex: UserSex.MALE },
    { name: "Usha", surname: "Mohan", sex: UserSex.FEMALE },
    { name: "Dinesh", surname: "Sharma", sex: UserSex.MALE },
    { name: "Sunita", surname: "Patel", sex: UserSex.FEMALE },
    { name: "Mahesh", surname: "Kumar", sex: UserSex.MALE },
    { name: "Rashmi", surname: "Singh", sex: UserSex.FEMALE },
    { name: "Arun", surname: "Nair", sex: UserSex.MALE },
    { name: "Kavita", surname: "Iyer", sex: UserSex.FEMALE },
    { name: "Prakash", surname: "Joshi", sex: UserSex.MALE },
    { name: "Anjali", surname: "Shah", sex: UserSex.FEMALE },
    { name: "Ravi", surname: "Gupta", sex: UserSex.MALE },
    { name: "Meena", surname: "Verma", sex: UserSex.FEMALE },
    { name: "Sunil", surname: "Mishra", sex: UserSex.MALE },
    { name: "Pooja", surname: "Chopra", sex: UserSex.FEMALE },
    { name: "Ramesh", surname: "Agarwal", sex: UserSex.MALE },
    { name: "Savita", surname: "Malhotra", sex: UserSex.FEMALE },
  ];

  const students = [];
  for (let i = 0; i < studentNames.length; i++) {
    const studentName = studentNames[i];
    const classIndex = Math.floor(i / 10); // 10 students per class
    const classItem = classes[Math.min(classIndex, classes.length - 1)]; // Ensure we don't exceed array bounds
    const age = 11 + classIndex; // 6th grade = 11 years
    
    const student = await prisma.student.create({
      data: {
        id: `student${i + 1}`,
        username: `student${i + 1}`,
        name: studentName.name,
        surname: studentName.surname,
        email: `${studentName.name.toLowerCase()}.${studentName.surname.toLowerCase()}@school.edu`,
        phone: `+91-987654${String(i + 1).padStart(4, '0')}`,
        address: `${100 + i} School Road, Chennai`,
        bloodType: ["A+", "B+", "O+", "AB+", "A-", "B-", "O-", "AB-"][i % 8],
        sex: studentName.sex,
        parentId: parents[i % parents.length].id,
        gradeId: classItem.gradeId,
        classId: classItem.id,
        birthday: new Date(new Date().getFullYear() - age, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
      },
    });
    students.push(student);
  }
  console.log(`✅ Created ${students.length} students`);

  // LESSONS - Create realistic timetable with subject rotation
  console.log("📅 Creating lessons...");
  const lessons: any[] = [];
  
  // Define subject rotation to ensure fair distribution
  const subjectRotation: { [key: string]: string[] } = {
    "Class 6A": ["Mathematics", "Science", "English", "Social Science", "Computer Science"],
    "Class 7A": ["Science", "Mathematics", "English", "Social Science", "Tamil"],
    "Class 8A": ["Mathematics", "Science", "English", "Social Science", "Hindi"],
    "Class 9A": ["Mathematics", "English", "Science", "Social Science", "Computer Science"],
    "Class 10A": ["Mathematics", "English", "Science", "Social Science", "Hindi"],
  };

  for (const classItem of classes) {
    // Define time slots
    const timeSlots = [
      { start: 9, end: 10, label: "9-10" },
      { start: 10, end: 11, label: "10-11" },
      { start: 11, end: 12, label: "11-12" },
    ];

    // Get subjects for this class (rotating to ensure fairness)
    const classSubjects = subjectRotation[classItem.name] || subjects.slice(0, 5); // Default to first 5 subjects
    
    for (let dayIndex = 0; dayIndex < 5; dayIndex++) { // 5 days a week
      for (let slotIndex = 0; slotIndex < timeSlots.length; slotIndex++) {
        const timeSlot = timeSlots[slotIndex];
        const subjectIndex = (dayIndex * timeSlots.length + slotIndex) % classSubjects.length;
        const subject = classSubjects[subjectIndex];
        
        // Find appropriate teacher for this subject
        const teacher = teachers.find((t: any) => 
          t.subjects.some((s: any) => s.id === subject.id)
        );
        
        if (teacher) {
          const lesson = await prisma.lesson.create({
            data: {
              name: `${subject.name} - ${classItem.name}`,
              day: Object.values(Day)[dayIndex],
              timeSlot: Object.values(TimeSlot)[timeSlot.start],
              subjectId: subject.id,
              classId: classItem.id,
              teacherId: teacher.id,
            },
          });
          lessons.push(lesson);
        }
      }
    }
  }
  console.log(`✅ Created ${lessons.length} lessons`);

  // ASSIGNMENTS for each subject in each class
  console.log("📝 Creating assignments...");
  const assignmentTitles = {
    "Mathematics": ["Algebra Worksheet", "Geometry Problems", "Statistics Project"],
    "Science": ["Science Experiment Report", "Biology Lab Assignment", "Chemistry Practical"],
    "English": ["Essay Writing", "Literature Analysis", "Grammar Exercise"],
    "Social Science": ["History Project", "Geography Map Work", "Civics Presentation"],
    "Computer Science": ["Programming Assignment", "Web Development Project", "Database Design"],
    "Tamil": ["Tamil Essay", "Poetry Analysis", "Grammar Practice"],
    "Hindi": ["Hindi Essay", "Story Writing", "Grammar Exercise"],
  };

  const assignments = [];
  for (const classItem of classes) {
    for (const subject of subjects) {
      const titles = assignmentTitles[subject.name as keyof typeof assignmentTitles];
      if (titles) {
        // Find all lessons for this class-subject combination
        const classSubjectLessons = lessons.filter(l => l.classId === classItem.id && l.subjectId === subject.id);
        if (classSubjectLessons.length > 0) {
          // Use the first lesson for all assignments to avoid duplicates
          const primaryLesson = classSubjectLessons[0];
          for (let i = 0; i < titles.length; i++) {
            const assignment = await prisma.assignment.create({
              data: {
                title: `${titles[i]} - ${classItem.name}`,
                startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
                dueDate: new Date(new Date().setDate(new Date().getDate() + 7)),
                lessonId: primaryLesson.id,
              },
            });
            assignments.push(assignment);
          }
        }
      }
    }
  }
  console.log(`✅ Created ${assignments.length} assignments`);

  // RESULTS for every student in every subject
  console.log("📊 Creating results...");
  let resultCount = 0;
  for (const student of students) {
    const classItem = classes.find(c => c.id === student.classId);
    if (classItem) {
      for (const subject of subjects) {
        // Find assignments for this student's class and subject
        const classAssignments = assignments.filter((a: any) => {
          const assignmentLesson = lessons.find((l: any) => l.id === a.lessonId);
          return assignmentLesson && assignmentLesson.classId === classItem.id && assignmentLesson.subjectId === subject.id;
        });
        
        // Create result for each assignment
        for (const assignment of classAssignments) {
          // Generate realistic marks with distribution
          const rand = Math.random();
          let score: number;
          
          if (rand < 0.1) {
            // 10% failing students
            score = Math.floor(Math.random() * 10) + 35; // 35-44
          } else if (rand < 0.3) {
            // 20% average students
            score = Math.floor(Math.random() * 20) + 45; // 45-64
          } else if (rand < 0.8) {
            // 50% good students
            score = Math.floor(Math.random() * 20) + 65; // 65-84
          } else {
            // 20% excellent students
            score = Math.floor(Math.random() * 15) + 85; // 85-99
          }
          
          await prisma.result.create({
            data: {
              score: score,
              studentId: student.id,
              assignmentId: assignment.id,
            },
          });
          resultCount++;
        }
      }
    }
  }
  console.log(`✅ Created ${resultCount} results`);

  // ATTENDANCE records (limited to avoid overwhelming data)
  console.log("📋 Creating attendance records...");
  let attendanceCount = 0;
  for (const student of students.slice(0, 20)) { // Create attendance for first 20 students
    const classItem = classes.find((c: any) => c.id === student.classId);
    if (classItem) {
      const studentLessons = lessons.filter((l: any) => l.classId === classItem.id);
      
      // Create attendance for last 10 days
      for (let dayOffset = 0; dayOffset < 10; dayOffset++) {
        const attendanceDate = new Date(new Date().setDate(new Date().getDate() - dayOffset));
        
        // Skip weekends
        if (attendanceDate.getDay() === 0 || attendanceDate.getDay() === 6) continue;
        
        // Create attendance for 2 lessons per day
        for (const lesson of studentLessons.slice(0, 2)) {
          await prisma.attendance.create({
            data: {
              date: attendanceDate,
              present: Math.random() > 0.05, // 95% attendance rate
              studentId: student.id,
              lessonId: lesson.id,
            },
          });
          attendanceCount++;
        }
      }
    }
  }
  console.log(`✅ Created ${attendanceCount} attendance records`);

  // EVENTS
  console.log("🎉 Creating events...");
  await prisma.event.createMany({
    data: [
      {
        title: "Annual Sports Day",
        description: "Inter-house sports competitions and athletic events",
        startTime: new Date(new Date().setDate(new Date().getDate() + 30)),
        endTime: new Date(new Date().setDate(new Date().getDate() + 31)),
        classId: null, // School-wide event
      },
      {
        title: "Science Exhibition",
        description: "Students showcase their science projects",
        startTime: new Date(new Date().setDate(new Date().getDate() + 45)),
        endTime: new Date(new Date().setDate(new Date().getDate() + 45)),
        classId: classes[2].id, // For Class 8A
      },
      {
        title: "Cultural Festival",
        description: "Annual cultural program with dance, music, and drama",
        startTime: new Date(new Date().setDate(new Date().getDate() + 60)),
        endTime: new Date(new Date().setDate(new Date().getDate() + 61)),
        classId: null, // School-wide event
      },
    ],
  });
  console.log("✅ Created 3 events");

  // ANNOUNCEMENTS
  console.log("📢 Creating announcements...");
  await prisma.announcement.createMany({
    data: [
      {
        title: "School Timings Change",
        description: "School will start at 8:30 AM from next week due to summer season",
        date: new Date(),
        classId: null,
      },
      {
        title: "Parent-Teacher Meeting",
        description: "Parent-teacher meeting scheduled for next Saturday",
        date: new Date(new Date().setDate(new Date().getDate() + 7)),
        classId: classes[0].id, // For Class 6A
      },
      {
        title: "Exam Schedule Released",
        description: "Mid-term examination schedule has been released. Please check the notice board.",
        date: new Date(new Date().setDate(new Date().getDate() - 2)),
        classId: null,
      },
    ],
  });
  console.log("✅ Created 3 announcements");

  // RELATIONSHIP VERIFICATION
  console.log("🔍 Verifying relationships...");
  
  // Verify each class has students
  for (const classItem of classes) {
    const studentCount = await prisma.student.count({
      where: { classId: classItem.id }
    });
    console.log(`  ${classItem.name}: ${studentCount} students`);
  }

  // Verify each subject has assignments
  for (const subject of subjects) {
    const assignmentCount = await prisma.assignment.count({
      where: {
        lesson: {
          subjectId: subject.id
        }
      }
    });
    console.log(`  ${subject.name}: ${assignmentCount} assignments`);
  }

  // Verify each student has results
  const studentsWithoutResults = await prisma.student.findMany({
    where: {
      results: {
        none: {}
      }
    }
  });
  
  if (studentsWithoutResults.length === 0) {
    console.log("  ✅ All students have results");
  } else {
    console.log(`  ⚠️  ${studentsWithoutResults.length} students without results`);
  }

  console.log("\n🎉 Database seeding completed successfully!");
  console.log(`📊 Summary:`);
  console.log(`  - ${grades.length} grades`);
  console.log(`  - ${classes.length} classes`);
  console.log(`  - ${subjects.length} subjects`);
  console.log(`  - ${teachers.length} teachers`);
  console.log(`  - ${parents.length} parents`);
  console.log(`  - ${students.length} students`);
  console.log(`  - ${lessons.length} lessons`);
  console.log(`  - ${assignments.length} assignments`);
  console.log(`  - ${resultCount} results`);
  console.log(`  - ${attendanceCount} attendance records`);
  console.log(`  - 3 events`);
  console.log(`  - 3 announcements`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("🔌 Disconnected from database");
  })
  .catch(async (e) => {
    console.error("❌ Error during seeding:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
