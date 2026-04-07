import Image from "next/image";
import Link from "next/link";
import EventCalendar from "./EventCalendar";
import EventList from "./EventList";

const EventCalendarContainer = async ({
  searchParams,
}: {
  searchParams: { [keys: string]: string | undefined };
}) => {
  const { date } = searchParams;
  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 p-5 h-fit hover:shadow-lg transition-all duration-200">
      <EventCalendar />
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-900 mt-4 mb-3">Events</h1>
        <Link href="/list/events" className="hover:opacity-80 transition-opacity">
          <Image src="/moreDark.png" alt="" width={20} height={20} />
        </Link>
      </div>
      <div className="flex flex-col gap-3 max-h-80 overflow-y-auto">
        <EventList dateParam={date} />
      </div>
    </div>
  );
};

export default EventCalendarContainer;
