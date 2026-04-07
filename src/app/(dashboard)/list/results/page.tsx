import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import ExportResults from "@/components/ExportResults";
import ClassFilter from "@/components/ClassFilter";
import SubjectFilter from "@/components/SubjectFilter";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Prisma } from "@prisma/client";
import Image from "next/image";

import { auth } from "@clerk/nextjs/server";
import {
  getTeacherIdFromClerkUserId,
  getStudentIdFromClerkUserId,
} from "@/lib/userMapping";

type ResultList = {
  id: number;
  title: string;
  studentName: string;
  studentSurname: string;
  teacherName: string;
  teacherSurname: string;
  score: number;
  className: string;
  startTime: Date;
  classId?: number;
};

const ResultListPage = async ({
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

  console.log("=== RESULTS PAGE DEBUG ===");
  console.log("Role:", role);
  console.log("Original userId:", userId);
  console.log("Mapped currentUserId:", currentUserId);
  console.log("=== RESULTS PAGE DEBUG END ===");

  const columns = [
    {
      header: "Title",
      accessor: "title",
    },
    {
      header: "Student",
      accessor: "student",
    },
    {
      header: "Score",
      accessor: "score",
      className: "hidden md:table-cell",
    },
    {
      header: "Teacher",
      accessor: "teacher",
      className: "hidden md:table-cell",
    },
    {
      header: "Class",
      accessor: "class",
      className: "hidden md:table-cell",
    },
    {
      header: "Date",
      accessor: "date",
      className: "hidden md:table-cell",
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

  const renderRow = (item: ResultList) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
    >
      <td className="flex items-center gap-4 p-4">{item.title}</td>
      <td>{item.studentName + " " + item.studentSurname}</td>
      <td className="hidden md:table-cell">{item.score}</td>
      <td className="hidden md:table-cell">
        {item.teacherName + " " + item.teacherSurname}
      </td>
      <td className="hidden md:table-cell">{item.className}</td>
      <td className="hidden md:table-cell">
        {new Intl.DateTimeFormat("en-US").format(item.startTime)}
      </td>
      <td>
        <div className="flex items-center gap-2">
          {(role === "admin" || role === "teacher") && (
            <>
              <FormContainer table="result" type="update" data={item} />
              <FormContainer table="result" type="delete" id={item.id} />
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1;

  // URL PARAMS CONDITION

  const query: Prisma.ResultWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "classId":
            query.OR = [
              { exam: { lesson: { classId: parseInt(value) } } },
              { assignment: { lesson: { classId: parseInt(value) } } },
            ];
            break;
          case "studentId":
            query.studentId = value;
            break;
          case "search":
            query.OR = [
              { exam: { title: { contains: value, mode: "insensitive" } } },
              { student: { name: { contains: value, mode: "insensitive" } } },
            ];
            break;
          case "subjectId":
            const subjectId = parseInt(value);
            query.OR = [
              { exam: { lesson: { subjectId } } },
              { assignment: { lesson: { subjectId } } },
            ];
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
      break;
    case "teacher":
      query.OR = [
        { exam: { lesson: { teacherId: currentUserId! } } },
        { assignment: { lesson: { teacherId: currentUserId! } } },
      ];
      break;

    case "student":
      query.studentId = currentUserId!;
      break;

    case "parent":
      query.student = {
        parentId: currentUserId!,
      };
      break;
    default:
      break;
  }

  const [dataRes, count] = await prisma.$transaction([
    prisma.result.findMany({
      where: query,
      include: {
        student: { select: { name: true, surname: true } },
        exam: {
          include: {
            lesson: {
              select: {
                id: true,
                class: { select: { id: true, name: true } },
                teacher: { select: { name: true, surname: true } },
              },
            },
          },
        },
        assignment: {
          include: {
            lesson: {
              select: {
                id: true,
                class: { select: { id: true, name: true } },
                teacher: { select: { name: true, surname: true } },
              },
            },
          },
        },
      },
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.result.count({ where: query }),
  ]);

  // Fetch classes for export dropdown
  let classes: { id: number; name: string }[] = [];
  // Fetch subjects for subject filter
  let subjects: { id: number; name: string }[] = [];

  if (role === "admin") {
    classes = await prisma.class.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
    subjects = await prisma.subject.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
  } else if (role === "teacher") {
    classes = await prisma.class.findMany({
      where: {
        lessons: {
          some: {
            teacherId: currentUserId!,
          },
        },
      },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
    // Fetch subjects taught by this teacher
    subjects = await prisma.subject.findMany({
      where: {
        lessons: {
          some: {
            teacherId: currentUserId!,
          },
        },
      },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    });
  }

  console.log("=== RESULTS DATA DEBUG ===");
  console.log("Query:", JSON.stringify(query, null, 2));
  console.log("Fetched count:", count);
  console.log("Fetched data count:", dataRes.length);
  console.log("Sample raw result:", dataRes[0]);
  console.log("=== RESULTS DATA DEBUG END ===");

  const data = dataRes.map((item) => {
    const assessmentTitle = item.exam?.title ?? item.assignment?.title ?? "N/A";

    const startTime =
      item.exam?.startTime ?? item.assignment?.startDate ?? new Date();

    return {
      id: item.id,
      title: assessmentTitle,
      studentName: item.student?.name ?? "N/A",
      studentSurname: item.student?.surname ?? "N/A",
      teacherName:
        item.exam?.lesson?.teacher?.name ??
        item.assignment?.lesson?.teacher?.name ??
        "N/A",
      teacherSurname:
        item.exam?.lesson?.teacher?.surname ??
        item.assignment?.lesson?.teacher?.surname ??
        "N/A",
      score: item.score,
      className:
        item.exam?.lesson?.class?.name ??
        item.assignment?.lesson?.class?.name ??
        "N/A",
      classId:
        item.exam?.lesson?.class?.id ?? item.assignment?.lesson?.class?.id,
      startTime: startTime,
    };
  });

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0 overflow-hidden">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">All Results</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <ClassFilter classes={classes} currentClassId={queryParams.classId} />
          <SubjectFilter
            subjects={subjects}
            currentSubjectId={queryParams.subjectId}
          />
          <div className="flex items-center gap-4 self-end">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/filter.png" alt="" width={14} height={14} />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/sort.png" alt="" width={14} height={14} />
            </button>
            {(role === "admin" || role === "teacher") && (
              <ExportResults
                classes={classes}
                subjects={subjects}
                userRole={role || ""}
              />
            )}
            {(role === "admin" || role === "teacher") && (
              <FormContainer table="result" type="create" />
            )}
          </div>
        </div>
      </div>
      {/* LIST */}
      <div className="overflow-x-auto">
        <Table columns={columns} renderRow={renderRow} data={data} />
      </div>
      {/* PAGINATION */}
      <Pagination page={p} count={count} />
    </div>
  );
};

export default ResultListPage;
