import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import BigCalendar from "@/components/BigCalender";
import EventCalendar from "@/components/EventCalendar";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { getStudentIdFromClerkUserId } from "@/lib/userMapping";

const StudentPage = async () => {
  const { userId } = auth();

  console.log("Debug - userId:", userId);

  // Get mapped student ID for students
  let studentIdToUse: string;

  if (userId && userId.startsWith("user_")) {
    // It's a Clerk user ID, map it to student ID using centralized mapping
    const mappedStudentId = getStudentIdFromClerkUserId(userId);
    studentIdToUse = mappedStudentId || userId;
  } else {
    // It's already a student ID, use it directly
    studentIdToUse = userId || "";
  }

  console.log("Debug - studentIdToUse:", studentIdToUse);

  const classItem = await prisma.class.findMany({
    where: {
      students: { some: { id: studentIdToUse } },
    },
  });

  console.log("Debug - classItem found:", classItem);
  console.log("Debug - classItem length:", classItem.length);
  return (
    <div className="p-4 flex gap-4 flex-col xl:flex-row h-full">
      {/* LEFT */}
      <div className="w-full xl:w-2/3">
        <div className="h-full bg-white p-4 rounded-md">
          {classItem.length > 0 ? (
            <>
              <h1 className="text-xl font-semibold">
                Schedule ({classItem[0].name})
              </h1>
              <BigCalendarContainer type="classId" id={classItem[0].id} />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full">
              <h1 className="text-xl font-semibold mb-4">No Class Assigned</h1>
              <p className="text-gray-500">
                {"You haven't been assigned to any class yet."}
              </p>
              <p className="text-gray-500">
                Please contact your administrator.
              </p>
            </div>
          )}
        </div>
      </div>
      {/* RIGHT */}
      <div className="w-full xl:w-1/3 flex flex-col gap-8">
        <EventCalendar />
        <Announcements />
      </div>
    </div>
  );
};

export default StudentPage;
