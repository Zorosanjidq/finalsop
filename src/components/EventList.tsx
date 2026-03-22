import prisma from "@/lib/prisma";

const EventList = async ({ dateParam }: { dateParam: string | undefined }) => {
  // Temporarily get all events without date filtering
  const data = await prisma.event.findMany({
    orderBy: { startTime: "desc" },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        No events scheduled
      </div>
    );
  }

  return data.map((event) => {
    const eventDate = new Date(event.startTime);
    eventDate.setHours(0, 0, 0, 0);
    const isToday = eventDate.getTime() === today.getTime();

    return (
      <div
        className={`p-3 rounded-md border-2 border-l-4 odd:border-l-lamaSky even:border-l-lamaPurple bg-white shadow-sm hover:shadow-md transition-shadow ${
          isToday ? "bg-blue-50 border-blue-200" : "border-gray-100"
        }`}
        key={event.id}
      >
        <div className="flex items-center justify-between">
          <h1 className="font-semibold text-gray-800 text-sm">{event.title}</h1>
          <span className="text-gray-600 text-xs font-medium bg-gray-50 px-2 py-1 rounded">
            {event.startTime.toLocaleTimeString("en-UK", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })}
          </span>
        </div>
        <p className="mt-2 text-gray-700 text-xs leading-relaxed line-clamp-2">{event.description}</p>
        {isToday && (
          <span className="inline-block mt-2 text-xs text-blue-600 font-medium">Today</span>
        )}
      </div>
    );
  });
};

export default EventList;
