"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

type ValuePiece = Date | null;

type Value = ValuePiece | [ValuePiece, ValuePiece];

const EventCalendar = () => {
  const [value, onChange] = useState<Value>(new Date());
  const [isClient, setIsClient] = useState(false);

  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (value instanceof Date && isClient) {
      router.push(`?date=${value}`);
    }
  }, [value, router, isClient]);

  if (!isClient) {
    return <div className="animate-pulse bg-gray-200 h-96 rounded-lg"></div>;
  }

  return <Calendar onChange={onChange} value={value} />;
};

export default EventCalendar;
