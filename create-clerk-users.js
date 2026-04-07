const { clerkClient } = require("@clerk/nextjs/server");
const { prisma } = require("./src/lib/prisma");

async function createClerkUsersForTeachers() {
  console.log("🔧 Creating Clerk users for existing teachers...");

  try {
    // Get all teachers that don't have Clerk user IDs (don't start with "user_")
    const teachers = await prisma.teacher.findMany({
      where: {
        NOT: {
          id: {
            startsWith: "user_",
          },
        },
      },
    });

    console.log(`Found ${teachers.length} teachers without Clerk users`);

    for (const teacher of teachers) {
      try {
        console.log(
          `Creating Clerk user for ${teacher.name} ${teacher.surname}...`,
        );

        // Create Clerk user
        const clerkUser = await clerkClient.users.createUser({
          username: teacher.username,
          password: "password123", // Default password
          firstName: teacher.name,
          lastName: teacher.surname,
          emailAddress: teacher.email ? [teacher.email] : [],
          publicMetadata: { role: "teacher" },
        });

        console.log(`✅ Created Clerk user: ${clerkUser.id}`);

        // Update teacher in Prisma with the Clerk user ID
        await prisma.teacher.update({
          where: { id: teacher.id },
          data: { id: clerkUser.id },
        });

        console.log(
          `✅ Updated teacher ID from ${teacher.id} to ${clerkUser.id}`,
        );
      } catch (error) {
        console.error(
          `❌ Failed to create Clerk user for ${teacher.username}:`,
          error,
        );
      }
    }

    console.log("🎉 Process completed!");
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createClerkUsersForTeachers();
