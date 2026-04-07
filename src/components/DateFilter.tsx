"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";

const DateFilter = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Get current date values from URL
  const currentStartDate = searchParams.get("startDate") || "";
  const currentEndDate = searchParams.get("endDate") || "";

  const handleDateFilter = () => {
    const startDate = (document.getElementById("startDate") as HTMLInputElement).value;
    const endDate = (document.getElementById("endDate") as HTMLInputElement).value;

    const params = new URLSearchParams(window.location.search);
    
    // Remove page parameter when filtering
    params.delete("page");
    
    if (startDate) {
      params.set("startDate", startDate);
    } else {
      params.delete("startDate");
    }
    
    if (endDate) {
      params.set("endDate", endDate);
    } else {
      params.delete("endDate");
    }
    
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    console.log("Date filter applied:", { startDate, endDate });
    router.push(newUrl);
  };

  const clearDateFilter = () => {
    const params = new URLSearchParams(window.location.search);
    params.delete("startDate");
    params.delete("endDate");
    params.delete("page");
    
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    router.push(newUrl);
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 bg-white rounded-full ring-[1.5px] ring-gray-300 px-3 py-2">
        <Image src="/date.png" alt="" width={14} height={14} />
        <input
          id="startDate"
          type="date"
          placeholder="Start Date"
          defaultValue={currentStartDate}
          className="w-[120px] bg-transparent outline-none text-xs"
        />
        <span className="text-gray-500 text-xs">to</span>
        <input
          id="endDate"
          type="date"
          placeholder="End Date"
          defaultValue={currentEndDate}
          className="w-[120px] bg-transparent outline-none text-xs"
        />
        <button
          onClick={handleDateFilter}
          className="text-xs text-gray-600 hover:text-gray-900 font-medium"
        >
          Filter
        </button>
        {(currentStartDate || currentEndDate) && (
          <button
            onClick={clearDateFilter}
            className="text-xs text-red-600 hover:text-red-900 font-medium"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default DateFilter;
