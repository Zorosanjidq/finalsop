import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Lesson, Prisma, Subject, Teacher } from "@prisma/client";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

type LessonList = Lesson & { 
  subject: Subject; 
  class: Class; 
  teacher: Teacher;
};


const LessonListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  console.log("=== LESSONS PAGE LOADED ===");
  console.log("Raw searchParams:", searchParams);
  
  const { sessionClaims, userId } = auth();
  
  // Get role using same logic as middleware
  let role = (sessionClaims?.metadata as { role?: string })?.role;
  
  // If not found in sessionClaims, try getting from user directly
  if (!role && userId) {
    try {
      const { clerkClient } = await import("@clerk/nextjs/server");
      const user = await clerkClient.users.getUser(userId);
      role = user.publicMetadata.role as string;
    } catch (error) {
      console.log("Error getting user role:", error);
    }
  }
  
  console.log("Lessons page - role:", role); // Debug log


const columns = [
  {
    header: "Subject Name",
    accessor: "name",
  },
  {
    header: "Class",
    accessor: "class",
  },
  {
    header: "Teacher",
    accessor: "teacher",
    className: "hidden md:table-cell",
  },
  ...(role === "admin"
    ? [
        {
          header: "Actions",
          accessor: "action",
        },
      ]
    : []),
];

const renderRow = (item: LessonList) => {
  const formatTimeSlot = (timeSlot: string) => {
    const timeMap: { [key: string]: string } = {
      "PERIOD_1_8_00_9_00": "8:00 AM - 9:00 AM",
      "PERIOD_2_9_00_10_00": "9:00 AM - 10:00 AM", 
      "PERIOD_3_10_00_11_00": "10:00 AM - 11:00 AM",
      "PERIOD_4_11_00_12_00": "11:00 AM - 12:00 PM",
      "LUNCH_12_00_1_00": "12:00 PM - 1:00 PM",
      "PERIOD_5_1_00_2_00": "1:00 PM - 2:00 PM",
      "PERIOD_6_2_00_3_00": "2:00 PM - 3:00 PM",
      "PERIOD_7_3_00_4_00": "3:00 PM - 4:00 PM"
    };
    return timeMap[timeSlot] || timeSlot;
  };

  return (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="flex items-center gap-4 p-4">
        <div>
          <div className="font-medium">{item.subject?.name ?? "N/A"}</div>
          <div className="text-xs text-gray-500">{item.name}</div>
        </div>
      </td>
      <td>{item.class?.name ?? "N/A"}</td>
      <td className="hidden md:table-cell">
        <div>
          <div>{item.teacher?.name + " " + (item.teacher?.surname ?? "")}</div>
          <div className="text-xs text-gray-500">{item.day}</div>
          <div className="text-xs text-gray-500">{formatTimeSlot(item.timeSlot)}</div>
        </div>
      </td>
      <td>
        <div className="flex items-center gap-2">
          {role === "admin" && (
            <>
              <FormContainer table="lesson" type="update" data={item} />
              <FormContainer table="lesson" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1;

  console.log("Lessons page - searchParams:", searchParams);
  console.log("Lessons page - queryParams:", queryParams);

  // URL PARAMS CONDITION

  const query: Prisma.LessonWhereInput = {};

  // Simple search logic
  if (queryParams.search) {
    const searchValue = queryParams.search;
    console.log("Search value found:", searchValue);
    query.OR = [
      { subject: { name: { contains: searchValue, mode: "insensitive" } } },
      { teacher: { name: { contains: searchValue, mode: "insensitive" } } },
    ];
    console.log("Search query applied:", query);
  } else {
    console.log("No search value found");
  }

  // Handle class filter
  if (queryParams.classId) {
    query.classId = parseInt(queryParams.classId);
    console.log("Class filter applied:", queryParams.classId);
  }

  // Handle teacher filter
  if (queryParams.teacherId) {
    query.teacherId = queryParams.teacherId;
    console.log("Teacher filter applied:", queryParams.teacherId);
  }

  console.log("Final Prisma query:", query);

  const [data, count] = await prisma.$transaction([
    prisma.lesson.findMany({
      where: query,
      include: {
        subject: { select: { name: true } },
        class: { select: { name: true } },
        teacher: { select: { name: true, surname: true } },
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.lesson.count({ where: query }),
  ]);

  console.log("=== LESSONS PAGE DEBUG ===");
  console.log("Fetched data count:", data.length);
  console.log("Total count:", count);
  console.log("Fetched lessons:", data.map(l => ({ 
    id: l.id, 
    subject: l.subject.name, 
    class: l.class.name, 
    teacher: `${l.teacher.name} ${l.teacher.surname}` 
  })));
  console.log("=== LESSONS PAGE DEBUG END ===");

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">All Lessons</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-4 self-end">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/filter.png" alt="" width={14} height={14} />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/sort.png" alt="" width={14} height={14} />
            </button>
            {role === "admin" && <FormContainer table="lesson" type="create" />}
          </div>
        </div>
      </div>
      {/* LIST */}
      <Table columns={columns} renderRow={renderRow} data={data} />
      {/* PAGINATION */}
      <Pagination page={p} count={count} />
    </div>
  );
};

export default LessonListPage;
