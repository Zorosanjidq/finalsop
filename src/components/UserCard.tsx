import prisma from "@/lib/prisma";
import Image from "next/image";

const UserCard = async ({
  type,
}: {
  type: "admin" | "teacher" | "student" | "parent";
}) => {
  const modelMap: Record<typeof type, any> = {
    admin: prisma.admin,
    teacher: prisma.teacher,
    student: prisma.student,
    parent: prisma.parent,
  };

  const data = await modelMap[type].count();

  return (
    <div className="rounded-2xl odd:bg-lamaPurple even:bg-lamaYellow p-4 flex-1 min-w-[130px] hover:shadow-md transition-shadow">
      <div className="flex justify-between items-center">
        <span className="text-[10px] bg-white px-2 py-1 rounded-full text-green-600 font-medium">
          2024/25
        </span>
        <Image src="/more.png" alt="" width={20} height={20} className="cursor-pointer hover:opacity-80" />
      </div>
      <h1 className="text-3xl font-bold my-3 text-white">{data}</h1>
      <h2 className="capitalize text-sm font-semibold text-gray-100">{type}s</h2>
      <p className="text-xs text-gray-200 mt-1">Total registered</p>
    </div>
  );
};

export default UserCard;
