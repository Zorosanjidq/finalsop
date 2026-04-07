import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import * as XLSX from "xlsx";

export async function GET(req: Request) {
  try {
    const { userId, sessionClaims } = auth();
    // Get role the same way as middleware
    let role = (sessionClaims?.metadata as { role?: string })?.role;
    
    // Try to get role from publicMetadata if not found in sessionClaims
    if (!role && userId) {
      try {
        const { clerkClient } = await import("@clerk/nextjs/server");
        const user = await clerkClient.users.getUser(userId);
        role = user.publicMetadata.role as string;
      } catch (error) {
        console.log("Error getting user role from publicMetadata:", error);
      }
    }

    // Get mapped teacher ID for teachers, otherwise use Clerk user ID
    let currentUserId = userId;
    if (role === "teacher") {
      const userTeacherMapping: Record<string, string> = {
        "user_3Bw6VhLLa9tP5iEBzDqCkAfD5dN": "teacher1", // Rajesh Sharma
        "user_3BwSZAVCwuuV9AGqSqkGTclCIvi": "teacher2", // Priya Natarajan
        "user_2GHI789RST": "teacher3", // David Joseph
        "user_2JKL012OPQ": "teacher4", // Anita Reddy
        "user_2MNO345LMN": "teacher5", // Vikram Patel
        "user_2PQR678STU": "teacher6", // Lakshmi Kumar
        "user_2VWX901VWX": "teacher7", // Ramesh Singh
      };
      const mappedId = userTeacherMapping[userId!] || null;
      currentUserId = mappedId || userId;
    }

    console.log("=== EXPORT RESULTS API DEBUG ===");
    console.log("Role:", role);
    console.log("Original userId:", userId);
    console.log("Mapped currentUserId:", currentUserId);
    console.log("=== END EXPORT RESULTS API DEBUG ===");

    if (!userId || (role !== "admin" && role !== "teacher")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const subjectId = searchParams.get("subjectId");
    const classId = searchParams.get("classId");
    const assessmentType = searchParams.get("assessmentType");

    console.log("=== EXPORT RESULTS PARAMETERS ===");
    console.log("Subject ID:", subjectId);
    console.log("Class ID:", classId);
    console.log("Assessment Type:", assessmentType);
    console.log("=== END PARAMETERS ===");

    // Build the query
    const query: any = {
      where: {},
      orderBy: {
        id: "desc",
      },
    };

    // Add subject filter if specified
    if (subjectId && subjectId !== "all") {
      query.where.OR = [
        {
          exam: {
            lesson: {
              subjectId: parseInt(subjectId),
            },
          },
        },
        {
          assignment: {
            lesson: {
              subjectId: parseInt(subjectId),
            },
          },
        },
      ];
      console.log("Added subject filter:", subjectId);
    }

    // Add class filter if specified
    if (classId && classId !== "all") {
      const classFilter = {
        studentId: {
          in: await prisma.student
            .findMany({
              where: { classId: parseInt(classId) },
              select: { id: true },
            })
            .then(students => students.map(s => s.id))
        },
      };
      
      if (query.where.OR) {
        // If we already have OR conditions (from subject filter), we need to combine them
        query.where.AND = [
          { OR: query.where.OR },
          classFilter
        ];
        delete query.where.OR;
      } else {
        query.where = { ...query.where, ...classFilter };
      }
      console.log("Added class filter:", classId);
    }

    // Add assessment type filter if specified
    if (assessmentType && assessmentType !== "all") {
      const typeFilter = assessmentType === "exam" 
        ? { exam: { is: {} } }
        : { assignment: { is: {} } };
      
      if (query.where.AND) {
        query.where.AND.push(typeFilter);
      } else if (query.where.OR) {
        query.where.AND = [
          { OR: query.where.OR },
          typeFilter
        ];
        delete query.where.OR;
      } else {
        query.where = { ...query.where, ...typeFilter };
      }
      console.log("Added assessment type filter:", assessmentType);
    }

    // Add role-based filtering for teachers
    if (role === "teacher") {
      const teacherStudents = await prisma.student.findMany({
        where: {
          class: {
            lessons: {
              some: {
                teacherId: currentUserId!,
              },
            },
          },
        },
        select: { id: true },
      });
      
      query.where.studentId = {
        in: teacherStudents.map(s => s.id),
      };
    }

    // Fetch results
    const results = await prisma.result.findMany(query);

    // Fetch related data
    const students = await prisma.student.findMany({
      where: {
        id: {
          in: results.map(r => r.studentId),
        },
      },
      select: { id: true, name: true, surname: true, classId: true },
    });

    const classes = await prisma.class.findMany({
      select: { id: true, name: true },
    });

    const exams = await prisma.exam.findMany({
      where: {
        id: {
          in: results.filter(r => r.examId).map(r => r.examId!).filter(Boolean),
        },
      },
      select: { id: true, title: true },
    });

    const assignments = await prisma.assignment.findMany({
      where: {
        id: {
          in: results.filter(r => r.assignmentId).map(r => r.assignmentId!).filter(Boolean),
        },
      },
      select: { id: true, title: true },
    });

    // Create lookup maps
    const studentMap = students.reduce((map, student) => {
      map[student.id] = student;
      return map;
    }, {} as Record<string, any>);

    const classMap = classes.reduce((map, cls) => {
      map[cls.id] = cls.name;
      return map;
    }, {} as Record<number, string>);

    const examMap = exams.reduce((map, exam) => {
      map[exam.id] = exam;
      return map;
    }, {} as Record<number, any>);

    const assignmentMap = assignments.reduce((map, assignment) => {
      map[assignment.id] = assignment;
      return map;
    }, {} as Record<number, any>);

    // Transform data for Excel export
    const exportData = results.map((result) => {
      const student = studentMap[result.studentId];
      const className = classMap[student?.classId || 0] || "Unknown Class";
      
      const baseData = {
        "Result ID": result.id,
        "Student ID": result.studentId,
        "Student Name": student ? `${student.name} ${student.surname}`.trim() : "Unknown Student",
        "Class": className,
        "Score": result.score || 0,
        "Assessment Type": result.assignmentId ? "Assignment" : result.examId ? "Exam" : "Unknown",
      };

      // Add assignment details if available
      if (result.assignmentId && assignmentMap[result.assignmentId]) {
        const assignment = assignmentMap[result.assignmentId];
        return {
          ...baseData,
          "Assessment Title": assignment.title || "Unknown Assignment",
          "Assignment ID": result.assignmentId,
        };
      }

      // Add exam details if available
      if (result.examId && examMap[result.examId]) {
        const exam = examMap[result.examId];
        return {
          ...baseData,
          "Assessment Title": exam.title || "Unknown Exam",
          "Exam ID": result.examId,
        };
      }

      return baseData;
    });

    // Filter by assessment type if specified
    const filteredData = assessmentType && assessmentType !== "all" 
      ? exportData.filter(item => item["Assessment Type"].toLowerCase() === assessmentType.toLowerCase())
      : exportData;

    // Create Excel workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(filteredData);

    // Set column widths
    const colWidths = [
      { wch: 12 }, // Result ID
      { wch: 12 }, // Student ID
      { wch: 20 }, // Student Name
      { wch: 15 }, // Class
      { wch: 8 },  // Score
      { wch: 15 }, // Assessment Type
      { wch: 25 }, // Assessment Title
      { wch: 12 }, // Assignment/Exam ID
    ];
    ws["!cols"] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Results");

    // Generate Excel file
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "buffer" });

    // Create filename based on filters
    let filename = "results_export";
    if (subjectId && subjectId !== "all") {
      filename += `_subject_${subjectId}`;
    }
    if (classId && classId !== "all") {
      filename += `_class_${classId}`;
    }
    if (assessmentType && assessmentType !== "all") {
      filename += `_${assessmentType}`;
    }
    filename += ".xlsx";

    // Return the Excel file
    return new NextResponse(excelBuffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });

  } catch (error) {
    console.error("Error exporting results:", error);
    return NextResponse.json(
      { error: "Failed to export results" },
      { status: 500 }
    );
  }
}
