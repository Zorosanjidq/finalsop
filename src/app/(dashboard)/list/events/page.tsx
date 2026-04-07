import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Event, Prisma } from "@prisma/client";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

type EventList = Event & { class: Class };

const EventListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  console.log("=== EVENTS PAGE LOADED ===");

  const { sessionClaims, userId } = auth();

  // Get role using same logic as exams page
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

  console.log("Events page - role:", role); // Debug log

  // Get mapped teacher ID for teachers, otherwise use Clerk user ID
  let currentUserId = userId;
  if (role === "teacher") {
    const userTeacherMapping: Record<string, string> = {
      user_3Bw6VhLLa9tP5iEBzDqCkAfD5dN: "teacher1", // Rajesh Sharma
      user_3BwSZAVCwuuV9AGqSqkGTclCIvi: "teacher2", // Priya Natarajan
      user_2GHI789RST: "teacher3", // David Joseph
      user_2JKL012OPQ: "teacher4", // Anita Reddy
      user_2MNO345LMN: "teacher5", // Vikram Patel
      user_2PQR678STU: "teacher6", // Lakshmi Kumar
      user_2VWX901VWX: "teacher7", // Ramesh Singh
    };
    const mappedId = userTeacherMapping[userId!] || null;
    currentUserId = mappedId || userId;
  }

  console.log("Events page - mapped currentUserId:", currentUserId); // Debug log

  const columns = [
    {
      header: "Title",
      accessor: "title",
    },
    {
      header: "Class",
      accessor: "class",
    },
    {
      header: "Date",
      accessor: "date",
      className: "hidden md:table-cell",
    },
    {
      header: "Start Time",
      accessor: "startTime",
      className: "hidden md:table-cell",
    },
    {
      header: "End Time",
      accessor: "endTime",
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

  const renderRow = (item: EventList) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="flex items-center gap-4 p-4">{item.title}</td>
      <td>{item.class?.name || "-"}</td>
      <td className="hidden md:table-cell">
        {new Intl.DateTimeFormat("en-US").format(item.startTime)}
      </td>
      <td className="hidden md:table-cell">
        {item.startTime.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })}
      </td>
      <td className="hidden md:table-cell">
        {item.endTime.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })}
      </td>
      <td>
        <div className="flex items-center gap-2">
          {role === "admin" && (
            <>
              <FormContainer table="event" type="update" data={item} />
              <FormContainer table="event" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1;

  // URL PARAMS CONDITION

  const query: Prisma.EventWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "search":
            query.title = { contains: value, mode: "insensitive" };
            break;
          default:
            break;
        }
      }
    }
  }

  // ROLE CONDITIONS
  switch (role) {
    case "admin":
      // Admin sees all events
      break;
    case "teacher":
      query.OR = [
        { class: { lessons: { some: { teacherId: currentUserId! } } } },
        { classId: null },
      ];
      break;
    case "student":
      query.OR = [
        { class: { students: { some: { id: currentUserId! } } } },
        { classId: null },
      ];
      break;
    case "parent":
      query.OR = [
        { class: { students: { some: { parentId: currentUserId! } } } },
        { classId: null },
      ];
      break;
    default:
      break;
  }

  const [data, count] = await prisma.$transaction([
    prisma.event.findMany({
      where: query,
      include: {
        class: true,
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.event.count({ where: query }),
  ]);

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">All Events</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-4 self-end">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/filter.png" alt="" width={14} height={14} />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/sort.png" alt="" width={14} height={14} />
            </button>
            {role === "admin" && <FormContainer table="event" type="create" />}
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

export default EventListPage;
