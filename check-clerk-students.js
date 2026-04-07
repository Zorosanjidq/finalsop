const { clerkClient } = require('@clerk/nextjs/server');

async function checkClerkUsers() {
  try {
    // Get all users
    const users = await clerkClient.users.getUserList({
      limit: 100
    });
    
    console.log('Total Clerk users:', users.totalCount);
    
    // Filter users with student role
    const studentUsers = users.data.filter(user => {
      const role = user.publicMetadata.role || user.unsafeMetadata.role;
      return role === 'student';
    });
    
    console.log('\nStudent users in Clerk:');
    studentUsers.forEach(user => {
      console.log(`- ID: ${user.id}`);
      console.log(`  Email: ${user.emailAddresses[0]?.emailAddress}`);
      console.log(`  Username: ${user.username}`);
      console.log(`  Role: ${user.publicMetadata.role || user.unsafeMetadata.role}`);
      console.log('---');
    });
    
    if (studentUsers.length === 0) {
      console.log('No student users found in Clerk. You may need to:');
      console.log('1. Create a student user in Clerk');
      console.log('2. Set the role metadata to "student"');
      console.log('3. Use existing student credentials from the database');
    }
    
  } catch (error) {
    console.error('Error checking Clerk users:', error);
  }
}

// Only run if we have access to Clerk
if (process.env.CLERK_SECRET_KEY) {
  checkClerkUsers();
} else {
  console.log('CLERK_SECRET_KEY not found. Please check your environment variables.');
}
