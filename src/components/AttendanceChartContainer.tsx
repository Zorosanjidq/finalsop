import Image from "next/image";
import AttendanceChart from "./AttendanceChart";
import prisma from "@/lib/prisma";

const AttendanceChartContainer = async () => {
  const today = new Date();
  const dayOfWeek = today.getDay();

  // Calculate the start of the current week (Monday)
  // If today is Sunday (0), go back 6 days to Monday
  // Otherwise, go back to the most recent Monday
  const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - daysSinceMonday);
  weekStart.setHours(0, 0, 0, 0); // Set to start of day

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6); // End of week (Sunday)
  weekEnd.setHours(23, 59, 59, 999); // End of day

  console.log("=== WEEK CALCULATION DEBUG ===");
  console.log("Today:", today.toISOString());
  console.log("Day of week:", dayOfWeek);
  console.log("Days since Monday:", daysSinceMonday);
  console.log("Week start:", weekStart.toISOString());
  console.log("Week end:", weekEnd.toISOString());

  const resData = await prisma.attendance.findMany({
    where: {
      date: {
        gte: weekStart,
        lte: weekEnd,
      },
    },
    select: {
      date: true,
      present: true,
    },
  });

  console.log("Found attendance records:", resData.length);
  resData.forEach((record) => {
    console.log(
      `- ${record.date.toISOString()}: ${record.present ? "Present" : "Absent"}`,
    );
  });

  // console.log(data)

  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  const attendanceMap: { [key: string]: { present: number; absent: number } } =
    {
      Mon: { present: 0, absent: 0 },
      Tue: { present: 0, absent: 0 },
      Wed: { present: 0, absent: 0 },
      Thu: { present: 0, absent: 0 },
      Fri: { present: 0, absent: 0 },
    };

  resData.forEach((item) => {
    const itemDate = new Date(item.date);
    const dayOfWeek = itemDate.getDay();

    if (dayOfWeek >= 1 && dayOfWeek <= 5) {
      const dayName = daysOfWeek[dayOfWeek - 1];

      if (item.present) {
        attendanceMap[dayName].present += 1;
      } else {
        attendanceMap[dayName].absent += 1;
      }
    }
  });

  const data = daysOfWeek.map((day) => ({
    name: day,
    present: attendanceMap[day].present,
    absent: attendanceMap[day].absent,
  }));

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-5 h-full hover:shadow-lg transition-all duration-200 flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg font-bold text-gray-900">Weekly Attendance</h1>
        <Image
          src="/moreDark.png"
          alt=""
          width={20}
          height={20}
          className="cursor-pointer hover:opacity-80"
        />
      </div>
      <div className="flex-1">
        <AttendanceChart data={data} />
      </div>
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-600 font-medium">
          Average:{" "}
          {Math.round(
            data.reduce(
              (acc, day) =>
                acc + (day.present / (day.present + day.absent)) * 100,
              0,
            ) / data.length || 0,
          )}
          %
        </p>
      </div>
    </div>
  );
};

export default AttendanceChartContainer;
