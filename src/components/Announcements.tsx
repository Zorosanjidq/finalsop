import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";

const Announcements = async () => {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const roleConditions = {
    teacher: { lessons: { some: { teacherId: userId! } } },
    student: { students: { some: { id: userId! } } },
    parent: { students: { some: { parentId: userId! } } },
  };

  const data = await prisma.announcement.findMany({
    orderBy: { date: "desc" },
    // Temporarily remove role filtering to test
  });

  return (
    <div className="bg-white p-4 rounded-md shadow-sm h-fit">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-800">Announcements</h1>
        <Link href="/list/announcements" className="text-xs text-gray-600 hover:text-gray-800 cursor-pointer font-medium">View All</Link>
      </div>
      <div className="flex flex-col gap-3 mt-4 max-h-64 overflow-y-auto">
        {data.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No announcements available
          </div>
        ) : (
          data.map((announcement, index) => {
            const colors = [
              { bg: "bg-lamaSkyLight", border: "border-lamaSky" },
              { bg: "bg-lamaPurpleLight", border: "border-lamaPurple" },
              { bg: "bg-lamaYellowLight", border: "border-lamaYellow" },
            ];
            const colorScheme = colors[index % 3];
            
            return (
              <div key={announcement.id} className={`${colorScheme.bg} rounded-md p-3 border ${colorScheme.border} hover:shadow-sm transition-shadow`}>
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-gray-800 text-sm">{announcement.title}</h2>
                  <span className="text-xs text-gray-600 bg-white rounded-md px-2 py-1 shadow-sm">
                    {new Intl.DateTimeFormat("en-GB").format(announcement.date)}
                  </span>
                </div>
                <p className="text-xs text-gray-700 mt-2 leading-relaxed line-clamp-2">{announcement.description}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Announcements;
