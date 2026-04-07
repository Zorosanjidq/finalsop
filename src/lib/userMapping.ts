// Clerk user to teacher mapping
// This maps Clerk userId to database teacherId
export const userTeacherMapping = {
  // Add your Clerk user IDs here and map them to teacher IDs
  // Example: "clerk_1234567890": "teacher1"
  
  // For demonstration, map some sample Clerk-like IDs to teachers
  // You'll need to update these with actual Clerk user IDs
  "user_3Bw6VhLLa9tP5iEBzDqCkAfD5dN": "teacher1", // Rajesh Sharma - UPDATE WITH YOUR NEW CLERK ID
  "user_3BwSZAVCwuuV9AGqSqkGTclCIvi": "teacher2", // Priya Natarajan  
  "user_2GHI789RST": "teacher3", // David Joseph
  "user_2JKL012OPQ": "teacher4", // Anita Reddy
  "user_2MNO345LMN": "teacher5", // Vikram Patel
  "user_2PQR678STU": "teacher6", // Lakshmi Kumar
  "user_2VWX901VWX": "teacher7", // Ramesh Singh
};

// Clerk user to student mapping
// This maps Clerk userId to database studentId
export const userStudentMapping = {
  // Add your Clerk user IDs here and map them to student IDs
  // Example: "clerk_1234567890": "student1"
  
  // Updated with actual Clerk user IDs
  "user_3C25PmdQxRgfOZwWXyRtODaafyS": "student1", // Arjun Reddy - UPDATED WITH YOUR NEW CLERK ID
  "user_3C25iRVGYVrcmGJL6Y1hsdkSqjY": "student12", // Kavita Mishra - Class 7A
  "user_3C25yrDLJVUlloJIjqIt3hCiWSH": "student43", // Arun Nair - Class 10A
  // "user_0987654321": "student2", // Priya Natarajan - UPDATE WITH YOUR NEW CLERK ID
  // "user_5678901234": "student3", // David Joseph - UPDATE WITH YOUR NEW CLERK ID
};

// Helper function to get teacher ID from Clerk user ID
export function getTeacherIdFromClerkUserId(clerkUserId: string): string | null {
  return (userTeacherMapping as Record<string, string>)[clerkUserId] || null;
}

// Helper function to get student ID from Clerk user ID
export function getStudentIdFromClerkUserId(clerkUserId: string): string | null {
  return (userStudentMapping as Record<string, string>)[clerkUserId] || null;
}

// Helper function to get all available teachers for debugging
export function getAllTeacherMappings() {
  return userTeacherMapping;
}

// Helper function to get all available students for debugging
export function getAllStudentMappings() {
  return userStudentMapping;
}
