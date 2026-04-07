import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import DateFilter from "@/components/DateFilter";
import ExportAttendance from "@/components/ExportAttendance";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Attendance, Class, Prisma, Student, Lesson } from "@prisma/client";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";
import {
  getTeacherIdFromClerkUserId,
  getStudentIdFromClerkUserId,
} from "@/lib/userMapping";

const AttendanceListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
  const { userId, sessionClaims } = auth();

  // Get role the same way as middleware - try sessionClaims first, then publicMetadata
  let role = (sessionClaims?.metadata as { role?: string })?.role;

  // If not found in sessionClaims, try getting from user directly (like middleware)
  if (!role && userId) {
    try {
      const { clerkClient } = await import("@clerk/nextjs/server");
      const user = await clerkClient.users.getUser(userId);
      role = user.publicMetadata.role as string;
    } catch (error) {
      console.log("Error getting user role:", error);
    }
  }

  // Get mapped teacher ID for teachers, student ID for students
  let currentUserId = userId;
  if (role === "teacher") {
    currentUserId = getTeacherIdFromClerkUserId(userId!) || userId;
  } else if (role === "student") {
    currentUserId = getStudentIdFromClerkUserId(userId!) || userId;
  }

  console.log("=== ATTENDANCE PAGE DEBUG ===");
  console.log("Role:", role);
  console.log("Original userId:", userId);
  console.log("Mapped currentUserId:", currentUserId);
  console.log("=== ATTENDANCE PAGE DEBUG END ===");

  const columns = [
    {
      header: "Student",
      accessor: "student",
    },
    {
      header: "Class",
      accessor: "class",
    },
    {
      header: "Date",
      accessor: "date",
    },
    {
      header: "Status",
      accessor: "present",
    },
    {
      header: "Lesson",
      accessor: "lesson",
    },
    ...(role === "admin" || role === "teacher"
      ? [
          {
            header: "Actions",
            accessor: "action",
          },
        ]
      : []),
  ];

  const renderRow = (item: any) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="flex items-center gap-2 p-4">
        <div className="flex items-center gap-3">
          <Image
            src={item.student?.img || "/noAvatar.png"}
            alt=""
            width={40}
            height={40}
            className="rounded-full object-cover"
          />
          <div className="flex flex-col">
            <h3 className="font-semibold">
              {item.student?.name} {item.student?.surname}
            </h3>
            <p className="text-xs text-gray-500">{item.student?.email}</p>
          </div>
        </div>
      </td>
      <td className="hidden md:table-cell">
        <span className="text-sm font-medium text-gray-900">
          {item.student?.class?.name || "N/A"}
        </span>
      </td>
      <td>{new Intl.DateTimeFormat("en-GB").format(item.date)}</td>
      <td>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            item.present
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {item.present ? "Present" : "Absent"}
        </span>
      </td>
      <td>{item.lesson?.subject?.name || "N/A"}</td>
      <td>
        <div className="flex items-center gap-2">
          {(role === "admin" || role === "teacher") && (
            <>
              <FormContainer table="attendance" type="update" data={item} />
              <FormContainer table="attendance" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1;

  // URL PARAMS CONDITION
  const query: Prisma.AttendanceWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "search":
            query.student = {
              name: { contains: value, mode: "insensitive" },
            };
            break;
          case "classId":
            query.lesson = {
              class: {
                id: parseInt(value),
              },
            };
            break;
          case "startDate":
            query.date = Object.assign({}, query.date, {
              gte: new Date(value),
            });
            break;
          case "endDate":
            query.date = Object.assign({}, query.date, {
              lte: new Date(value),
            });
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
      // Admin sees all attendance
      break;
    case "teacher":
      query.lesson = {
        teacherId: currentUserId!,
      };
      break;
    case "student":
      query.student = {
        id: currentUserId!,
      };
      break;
    case "parent":
      query.student = {
        parent: {
          id: currentUserId!,
        },
      };
      break;
    default:
      break;
  }

  const [data, count] = await prisma.$transaction([
    prisma.attendance.findMany({
      where: query,
      include: {
        student: {
          select: {
            name: true,
            surname: true,
            email: true,
            img: true,
            class: {
              select: { name: true },
            },
          },
        },
        lesson: {
          select: { subject: { select: { name: true } } },
        },
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.attendance.count({ where: query }),
  ]);

  // Fetch classes for export dropdown (only for admins)
  let classes: { id: number; name: string }[] = [];
  if (role === "admin") {
    classes = await prisma.class.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
  }

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">
          All Attendance Records
        </h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <DateFilter />
          <div className="flex items-center gap-4 self-end">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/filter.png" alt="" width={14} height={14} />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/sort.png" alt="" width={14} height={14} />
            </button>
            {(role === "admin" || role === "teacher") && (
              <ExportAttendance classes={classes} userRole={role || ""} />
            )}
            {(role === "admin" || role === "teacher") && (
              <FormContainer table="attendance" type="create" />
            )}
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

export default AttendanceListPage;
