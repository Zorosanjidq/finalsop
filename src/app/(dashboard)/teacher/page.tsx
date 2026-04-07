import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import EventCalendarContainer from "@/components/EventCalendarContainer";
import { auth } from "@clerk/nextjs/server";

const TeacherPage = async ({
  searchParams,
}: {
  searchParams: { [keys: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = auth();

  // Get role using same logic as middleware
  let role = (sessionClaims?.metadata as { role?: string })?.role;

  // If not found in sessionClaims, try getting from user directly
  if (!role && userId) {
    try {
      const { clerkClient } = await import("@clerk/nextjs/server");
      const user = await clerkClient.users.getUser(userId);
      role = user.publicMetadata.role as string;
    } catch (error) {
      console.log("Error getting user role in TeacherPage:", error);
    }
  }

  // Get mapped teacher ID for teachers
  let currentUserId = userId;
  if (role === "teacher") {
    const userTeacherMapping: Record<string, string> = {
      user_3Bw6VhLLa9tP5iEBzDqCkAfD5dN: "teacher1", // Rajesh Sharma
      user_3BwSZAVCwuuV9AGqSqkGTclCIvi: "teacher2", // Priya Natarajan
      user_2GHI789RST: "teacher3", // David Joseph
      user_2JKL012OPQ: "teacher4", // Anita Reddy
      user_2MNO345LMN: "teacher5", // Vikram Patel
      user_2PQR678STU: "teacher6", // Lakshmi Kumar
      user_2VWX901VWX: "teacher7", // Ramesh Singh
    };
    const mappedId = userTeacherMapping[userId!] || null;
    currentUserId = mappedId || userId;
  }

  return (
    <div className="p-4 flex gap-4 flex-col xl:flex-row h-full">
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="h-full bg-white p-4 rounded-md">
          <h1 className="text-xl font-semibold">Schedule</h1>
          <BigCalendarContainer type="teacherId" id={currentUserId!} />
        </div>
      </div>
      {/* RIGHT */}
      <div className="w-full xl:w-1/3 flex flex-col gap-8">
        <Announcements />
        <EventCalendarContainer searchParams={searchParams} />
      </div>
    </div>
  );
};

export default TeacherPage;
