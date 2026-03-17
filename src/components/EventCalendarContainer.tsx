import Image from "next/image";
import EventCalendar from "./EventCalendar";
import EventList from "./EventList";

const EventCalendarContainer = async ({
  searchParams,
}: {
  searchParams: { [keys: string]: string | undefined };
}) => {
  const { date } = searchParams;
  return (
    <div className="bg-white p-4 rounded-md shadow-sm h-fit">
      <EventCalendar />
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-800 mt-4 mb-2">Events</h1>
        <Image src="/moreDark.png" alt="" width={20} height={20} className="cursor-pointer hover:opacity-80" />
      </div>
      <div className="flex flex-col gap-3 max-h-64 overflow-y-auto">
        <EventList dateParam={date} />
      </div>
    </div>
  );
};

export default EventCalendarContainer;
