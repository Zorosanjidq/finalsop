"use client";

import { UserPlus, Users, CheckSquare } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ActionButtons = () => {
  const pathname = usePathname();
  
  // Determine which buttons to show based on current route
  const showAddStudent = pathname === "/" || pathname.startsWith("/admin") || pathname.startsWith("/list/students");
  const showAddTeacher = pathname === "/" || pathname.startsWith("/admin") || pathname.startsWith("/list/teachers");
  const showMarkAttendance = pathname === "/" || pathname.startsWith("/admin") || pathname.startsWith("/list/attendance");
  
  return (
    <div className="flex items-center gap-4 flex-wrap mb-6">
      {showAddStudent && (
        <Link href="/list/students" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <UserPlus size={16} />
          Add Student
        </Link>
      )}
      {showAddTeacher && (
        <Link href="/list/teachers" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <Users size={16} />
          Add Teacher
        </Link>
      )}
      {showMarkAttendance && (
        <Link href="/list/attendance" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
          <CheckSquare size={16} />
          Mark Attendance
        </Link>
      )}
    </div>
  );
};

export default ActionButtons;
