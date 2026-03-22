import Image from "next/image";
import CountChart from "./CountChart";
import prisma from "@/lib/prisma";

const CountChartContainer = async () => {
  const data = await prisma.student.groupBy({
    by: ["sex"],
    _count: true,
  });

  const boys = data.find((d) => d.sex === "MALE")?._count || 0;
  const girls = data.find((d) => d.sex === "FEMALE")?._count || 0;

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl w-full h-full p-4 shadow-sm hover:shadow-md transition-shadow flex flex-col">
      {/* TITLE */}
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-lg font-bold text-gray-800">Students</h1>
        <Image src="/moreDark.png" alt="" width={20} height={20} className="cursor-pointer hover:opacity-80" />
      </div>
      {/* CHART */}
      <div className="flex-1">
        <CountChart boys={boys} girls={girls} />
      </div>
      {/* BOTTOM */}
      <div className="flex justify-center gap-8 mt-2">
        <div className="flex flex-col gap-1">
          <div className="w-4 h-4 bg-blue-500 rounded-full" />
          <h1 className="text-xl font-bold text-gray-800">{boys}</h1>
          <h2 className="text-xs text-gray-600 font-medium">
            Boys ({Math.round((boys / (boys + girls)) * 100)}%)
          </h2>
        </div>
        <div className="flex flex-col gap-1">
          <div className="w-4 h-4 bg-pink-500 rounded-full" />
          <h1 className="text-xl font-bold text-gray-800">{girls}</h1>
          <h2 className="text-xs text-gray-600 font-medium">
            Girls ({Math.round((girls / (boys + girls)) * 100)}%)
          </h2>
        </div>
      </div>
      <p className="text-center text-xs text-gray-500 mt-2">Total: {boys + girls} students</p>
    </div>
  );
};

export default CountChartContainer;
