"use client";

import { UserPlus, Users, CheckSquare } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";

const ActionButtons = () => {
  const pathname = usePathname();
  const { user } = useUser();

  // Get role from user metadata
  const role = user?.publicMetadata?.role as string;

  console.log("=== ACTION BUTTONS DEBUG ===");
  console.log("Pathname:", pathname);
  console.log("Role:", role);
  console.log("=== END ACTION BUTTONS DEBUG ===");

  // Determine which buttons to show based on current route AND role
  const showAddStudent =
    (pathname === "/" ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/list/students")) &&
    role === "admin";
  const showAddTeacher =
    (pathname === "/" ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/list/teachers")) &&
    role === "admin";
  const showMarkAttendance =
    (pathname === "/" ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/list/attendance")) &&
    (role === "admin" || role === "teacher");

  return (
    <div className="flex items-center gap-4 flex-wrap mb-6">
      {showAddStudent && (
        <Link
          href="/list/students"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <UserPlus size={16} />
          Add Student
        </Link>
      )}
      {showAddTeacher && (
        <Link
          href="/list/teachers"
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <Users size={16} />
          Add Teacher
        </Link>
      )}
      {showMarkAttendance && (
        <Link
          href="/list/attendance"
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
        >
          <CheckSquare size={16} />
          Mark Attendance
        </Link>
      )}
    </div>
  );
};

export default ActionButtons;
