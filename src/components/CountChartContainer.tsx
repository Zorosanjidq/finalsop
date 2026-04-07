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
    <div className="bg-white rounded-xl shadow-md border border-gray-200 w-full h-full p-5 hover:shadow-lg transition-all duration-200 flex flex-col">
      {/* TITLE */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg font-bold text-gray-900">Students</h1>
        <Image src="/moreDark.png" alt="" width={20} height={20} className="cursor-pointer hover:opacity-80" />
      </div>
      {/* CHART */}
      <div className="flex-1">
        <CountChart boys={boys} girls={girls} />
      </div>
      {/* BOTTOM */}
      <div className="flex justify-center gap-8 mt-4">
        <div className="flex flex-col gap-1">
          <div className="w-4 h-4 bg-primary-600 rounded-full" />
          <h1 className="text-xl font-bold text-gray-900">{boys}</h1>
          <h2 className="text-xs text-gray-600 font-medium">
            Boys ({Math.round((boys / (boys + girls)) * 100)}%)
          </h2>
        </div>
        <div className="flex flex-col gap-1">
          <div className="w-4 h-4 bg-secondary-600 rounded-full" />
          <h1 className="text-xl font-bold text-gray-900">{girls}</h1>
          <h2 className="text-xs text-gray-600 font-medium">
            Girls ({Math.round((girls / (boys + girls)) * 100)}%)
          </h2>
        </div>
      </div>
      <p className="text-center text-xs text-gray-500 mt-4">Total: {boys + girls} students</p>
    </div>
  );
};

export default CountChartContainer;
