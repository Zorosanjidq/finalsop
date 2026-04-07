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
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-5 h-fit">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-bold text-gray-900">Announcements</h1>
        <Link href="/list/announcements" className="text-xs text-primary-600 hover:text-primary-700 cursor-pointer font-medium transition-colors">View All</Link>
      </div>
      <div className="flex flex-col gap-3 max-h-80 overflow-y-auto">
        {data.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            No announcements available
          </div>
        ) : (
          data.map((announcement, index) => {
            // Use professional color scheme with border accents
            const colorSchemes = [
              { bg: "bg-primary-50", border: "border-l-4 border-primary-600" },
              { bg: "bg-secondary-50", border: "border-l-4 border-secondary-600" },
              { bg: "bg-accent-50", border: "border-l-4 border-accent-600" },
            ];
            const colorScheme = colorSchemes[index % 3];
            
            return (
              <div key={announcement.id} className={`${colorScheme.bg} ${colorScheme.border} rounded-r-lg p-4 hover:shadow-md transition-all duration-200`}>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="font-semibold text-gray-900 text-sm leading-tight">{announcement.title}</h2>
                  <span className="text-xs text-gray-600 bg-white rounded-md px-2 py-1 shadow-sm border border-gray-200">
                    {new Intl.DateTimeFormat("en-GB").format(announcement.date)}
                  </span>
                </div>
                <p className="text-xs text-gray-700 leading-relaxed line-clamp-3">{announcement.description}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Announcements;
