import FormContainer from "@/components/FormContainer";
import Pagination from "@/components/Pagination";
import StudentActions from "@/components/StudentActions";
import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import prisma from "@/lib/prisma";
import { ITEM_PER_PAGE } from "@/lib/settings";
import { Class, Grade, Prisma, Student } from "@prisma/client";
import { ArrowUp, ArrowDown, Filter, Plus, MapPin } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import Image from "next/image";
import Link from "next/link";

type StudentList = Student & { class: Class; grade: Grade };

// Helper function to split address into street and city
const formatAddress = (address: string) => {
  if (!address) return { street: "N/A", city: "" };

  const parts = address.split(",").map((part) => part.trim());
  return {
    street: parts[0] || "N/A",
    city: parts[1] || "",
  };
};

const StudentListPage = async ({
  searchParams,
}: {
  searchParams: { [key: string]: string | undefined };
}) => {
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

  console.log("Students page - role:", role); // Debug log

  const columns = [
    {
      header: "Info",
      accessor: "info",
    },
    {
      header: "Student ID",
      accessor: "studentId",
      className: "hidden md:table-cell",
    },
    {
      header: "Grade",
      accessor: "grade",
      className: "hidden md:table-cell",
    },
    {
      header: "Phone",
      accessor: "phone",
      className: "hidden lg:table-cell",
    },
    {
      header: "Address",
      accessor: "address",
      className: "hidden lg:table-cell",
    },
    {
      header: "Status",
      accessor: "status",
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

  const renderRow = (item: StudentList) => {
    const { street, city } = formatAddress(item.address);

    return (
      <tr
        key={item.id}
        className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaPurpleLight"
      >
        <td className="flex items-center gap-4 p-4">
          <Image
            src={item.img || "/noAvatar.png"}
            alt=""
            width={40}
            height={40}
            style={{ width: "auto", height: "auto" }}
            className="md:hidden xl:block w-10 h-10 rounded-full object-cover"
          />
          <div className="flex flex-col">
            <h3 className="font-semibold">{item.name}</h3>
            <p className="text-xs text-gray-500">{item.class?.name ?? "N/A"}</p>
          </div>
        </td>
        <td className="hidden md:table-cell">{item.username}</td>
        <td className="hidden md:table-cell">{item.grade?.level ?? "N/A"}</td>
        <td className="hidden md:table-cell">{item.phone}</td>
        <td className="hidden lg:table-cell">
          <div className="flex items-start gap-2">
            <MapPin size={14} className="text-gray-400 mt-0.5 flex-shrink-0" />
            <div className="flex flex-col leading-tight">
              <span className="font-medium text-sm text-gray-800">
                {street}
              </span>
              {city && <span className="text-xs text-gray-500">{city}</span>}
            </div>
          </div>
        </td>
        <td className="hidden md:table-cell">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              item.status === "ACTIVE"
                ? "bg-green-100 text-green-800"
                : item.status === "SUSPENDED"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-red-100 text-red-800"
            }`}
          >
            {item.status === "ACTIVE"
              ? "Active"
              : item.status === "SUSPENDED"
                ? "Suspended"
                : "Received TC"}
          </span>
        </td>
        <td>
          <StudentActions student={item} />
        </td>
      </tr>
    );
  };

  const { page, ...queryParams } = searchParams;

  const p = page ? parseInt(page) : 1;

  // URL PARAMS CONDITION

  const query: Prisma.StudentWhereInput = {};

  if (queryParams) {
    for (const [key, value] of Object.entries(queryParams)) {
      if (value !== undefined) {
        switch (key) {
          case "teacherId":
            query.class = {
              lessons: {
                some: {
                  teacherId: value,
                },
              },
            };
            break;
          case "search":
            query.name = { contains: value, mode: "insensitive" };
            break;
          default:
            break;
        }
      }
    }
  }

  const [data, count] = await prisma.$transaction([
    prisma.student.findMany({
      where: query,
      include: {
        class: true,
        grade: true,
      },
      orderBy: [
        { grade: { level: "asc" } },
        { class: { name: "asc" } },
        { name: "asc" },
      ],
      take: ITEM_PER_PAGE,
      skip: ITEM_PER_PAGE * (p - 1),
    }),
    prisma.student.count({ where: query }),
  ]);

  console.log("=== STUDENTS PAGE DATA DEBUG ===");
  console.log("Fetched students data:", data);
  console.log("First student ID:", data[0]?.id);
  console.log("First student username:", data[0]?.username);
  console.log("=== STUDENTS PAGE DATA DEBUG END ===");

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">All Students</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-4 self-end">
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Plus size={14} className="text-white" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <ArrowUp size={14} className="text-white" />
              <ArrowDown size={14} className="text-white" />
            </button>
            {/* Temporarily show for all users to test */}
            <FormContainer table="student" type="create" />
            {/* {role === "admin" && (
              <FormContainer table="student" type="create" />
            )} */}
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

export default StudentListPage;
