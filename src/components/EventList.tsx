import prisma from "@/lib/prisma";

const EventList = async ({ dateParam }: { dateParam: string | undefined }) => {
  // Temporarily get all events without date filtering
  const data = await prisma.event.findMany({
    orderBy: { startTime: "desc" },
  });

  return data.map((event) => (
    <div
      className="p-4 rounded-md border-2 border-gray-100 border-l-4 odd:border-l-lamaSky even:border-l-lamaPurple bg-white shadow-sm"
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
      <p className="mt-2 text-gray-700 text-sm leading-relaxed">{event.description}</p>
    </div>
  ));
};

export default EventList;
