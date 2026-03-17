const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding announcements and events...');

  // Add announcements
  await prisma.announcement.createMany({
    data: [
      {
        title: "School Assembly Tomorrow",
        description: "There will be a school assembly tomorrow at 9 AM in the main hall. All students are required to attend.",
        date: new Date(),
        classId: null, // General announcement
      },
      {
        title: "Parent-Teacher Meeting",
        description: "Parent-teacher meetings scheduled for next week. Please check your schedules and book appointments.",
        date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        classId: null,
      },
      {
        title: "Exam Schedule Released",
        description: "Final examination schedule has been released. Please check the notice board for detailed timings.",
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
        classId: null,
      },
    ],
    skipDuplicates: true,
  });

  // Add events for today and upcoming days
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  await prisma.event.createMany({
    data: [
      {
        title: "Mathematics Exam",
        description: "Final mathematics examination for Grade 10",
        startTime: new Date(today.setHours(9, 0, 0, 0)),
        endTime: new Date(today.setHours(11, 0, 0, 0)),
        classId: 1,
      },
      {
        title: "Science Fair",
        description: "Annual science fair exhibition",
        startTime: new Date(today.setHours(14, 0, 0, 0)),
        endTime: new Date(today.setHours(17, 0, 0, 0)),
        classId: 2,
      },
      {
        title: "Sports Day Practice",
        description: "Practice session for upcoming sports day",
        startTime: new Date(tomorrow.setHours(10, 0, 0, 0)),
        endTime: new Date(tomorrow.setHours(12, 0, 0, 0)),
        classId: 3,
      },
    ],
    skipDuplicates: true,
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
