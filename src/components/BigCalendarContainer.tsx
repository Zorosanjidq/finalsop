import prisma from "@/lib/prisma";
import BigCalendar from "./BigCalender";
import { adjustScheduleToCurrentWeek } from "@/lib/utils";
import { Day, TimeSlot } from "@prisma/client";

// Helper function to convert Day enum to JavaScript day number (0-6, where 0 is Sunday)
const getDayNumber = (day: Day): number => {
  switch (day) {
    case Day.MONDAY:
      return 1;
    case Day.TUESDAY:
      return 2;
    case Day.WEDNESDAY:
      return 3;
    case Day.THURSDAY:
      return 4;
    case Day.FRIDAY:
      return 5;
    default:
      return 1; // Default to Monday
  }
};

// Helper function to convert TimeSlot enum to hours
const getTimeSlotHours = (
  timeSlot: TimeSlot,
): { startHour: number; endHour: number } => {
  switch (timeSlot) {
    case TimeSlot.PERIOD_1_8_00_9_00:
      return { startHour: 8, endHour: 9 };
    case TimeSlot.PERIOD_2_9_00_10_00:
      return { startHour: 9, endHour: 10 };
    case TimeSlot.PERIOD_3_10_00_11_00:
      return { startHour: 10, endHour: 11 };
    case TimeSlot.PERIOD_4_11_00_12_00:
      return { startHour: 11, endHour: 12 };
    case TimeSlot.LUNCH_12_00_1_00:
      return { startHour: 12, endHour: 13 };
    case TimeSlot.PERIOD_5_1_00_2_00:
      return { startHour: 13, endHour: 14 };
    case TimeSlot.PERIOD_6_2_00_3_00:
      return { startHour: 14, endHour: 15 };
    case TimeSlot.PERIOD_7_3_00_4_00:
      return { startHour: 15, endHour: 16 };
    default:
      return { startHour: 8, endHour: 9 }; // Default to first period
  }
};

const BigCalendarContainer = async ({
  type,
  id,
}: {
  type: "teacherId" | "classId";
  id: string | number;
}) => {
  let dataRes;

  if (type === "teacherId") {
    // Inline teacher mapping function
    const userTeacherMapping: Record<string, string> = {
      user_3Bw6VhLLa9tP5iEBzDqCkAfD5dN: "teacher1", // Rajesh Sharma
      user_3BwSZAVCwuuV9AGqSqkGTclCIvi: "teacher2", // Priya Natarajan
      user_2GHI789RST: "teacher3", // David Joseph
      user_2JKL012OPQ: "teacher4", // Anita Reddy
      user_2MNO345LMN: "teacher5", // Vikram Patel
      user_2PQR678STU: "teacher6", // Lakshmi Kumar
      user_2VWX901VWX: "teacher7", // Ramesh Singh
    };

    let teacherIdToUse: string;

    // Check if the received ID is a Clerk user ID (starts with "user_") or a teacher ID
    if (typeof id === "string" && id.startsWith("user_")) {
      // It's a Clerk user ID, map it to teacher ID
      const mappedTeacherId = userTeacherMapping[id] || null;
      teacherIdToUse = mappedTeacherId || id;
    } else {
      // It's already a teacher ID, use it directly
      teacherIdToUse = id as string;
    }

    // Use the determined teacher ID
    dataRes = await prisma.lesson.findMany({
      where: {
        teacherId: teacherIdToUse,
      },
    });
  } else {
    dataRes = await prisma.lesson.findMany({
      where: {
        classId: id as number,
      },
    });
  }

  // For teacher schedules, redistribute lessons into sequential timetable
  let processedDataRes = dataRes;

  if (type === "teacherId") {
    // Define fixed time slots in order
    const timeSlots = [
      TimeSlot.PERIOD_1_8_00_9_00,
      TimeSlot.PERIOD_2_9_00_10_00,
      TimeSlot.PERIOD_3_10_00_11_00,
      TimeSlot.PERIOD_4_11_00_12_00,
      TimeSlot.PERIOD_5_1_00_2_00,
      TimeSlot.PERIOD_6_2_00_3_00,
      TimeSlot.PERIOD_7_3_00_4_00,
    ];

    // Group lessons by day
    const lessonsByDay = new Map<Day, typeof dataRes>();

    dataRes.forEach((lesson) => {
      if (!lessonsByDay.has(lesson.day)) {
        lessonsByDay.set(lesson.day, []);
      }
      lessonsByDay.get(lesson.day)!.push(lesson);
    });

    // Redistribute lessons for each day
    processedDataRes = [];

    lessonsByDay.forEach((dayLessons, day) => {
      // Sort lessons consistently by classId then by subjectId for predictable ordering
      const sortedLessons = dayLessons.sort((a, b) => {
        if (a.classId !== b.classId) {
          return a.classId - b.classId;
        }
        return (a.subjectId || 0) - (b.subjectId || 0);
      });

      // Map each lesson to a sequential time slot
      sortedLessons.forEach((lesson, index) => {
        if (index < timeSlots.length) {
          // Create new lesson with reassigned time slot
          processedDataRes.push({
            ...lesson,
            timeSlot: timeSlots[index],
          });
        }
        // If there are more lessons than available slots, they won't be included
        // (this prevents overcrowding the schedule)
      });
    });

    console.log(
      `Teacher schedule redistributed: ${dataRes.length} original lessons -> ${processedDataRes.length} sequential lessons`,
    );
  }

  const data = processedDataRes.map((lesson, index) => {
    const dayNumber = getDayNumber(lesson.day);
    const { startHour, endHour } = getTimeSlotHours(lesson.timeSlot);

    // Create a base date with unique identifier to prevent duplicates
    const start = new Date(2024, 0, dayNumber, startHour, 0, 0, index); // Use index as milliseconds to ensure uniqueness
    const end = new Date(2024, 0, dayNumber, endHour, 0, 0, index);

    return {
      id: `lesson-${lesson.id}-${index}`, // Add unique ID
      title: lesson.name,
      start,
      end,
    };
  });

  const schedule = adjustScheduleToCurrentWeek(data);

  // Remove duplicate events based on title, start time, and end time
  const uniqueSchedule = schedule.filter(
    (event, index, self) =>
      index ===
      self.findIndex(
        (e) =>
          e.title === event.title &&
          e.start.getTime() === event.start.getTime() &&
          e.end.getTime() === event.end.getTime(),
      ),
  );

  return (
    <div className="">
      <BigCalendar data={uniqueSchedule} />
    </div>
  );
};

export default BigCalendarContainer;
