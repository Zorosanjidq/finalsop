import prisma from "@/lib/prisma";
import FormModal from "./FormModal";
import { auth } from "@clerk/nextjs/server";

export type FormContainerProps = {
  table:
    | "teacher"
    | "student"
    | "parent"
    | "subject"
    | "class"
    | "lesson"
    | "exam"
    | "assignment"
    | "result"
    | "attendance"
    | "event"
    | "announcement";
  type: "create" | "update" | "delete" | "status";
  data?: any;
  id?: number | string;
};

const FormContainer = async ({ table, type, data, id }: FormContainerProps) => {
  let relatedData: { [key: string]: any } = {};

  console.log("=== FORM CONTAINER GLOBAL DEBUG ===");
  console.log("Table:", table);
  console.log("Type:", type);
  console.log("Data:", data);
  console.log("ID:", id);

  // FORCE EXECUTION TEST
  if (table === "assignment") {
    console.log("🎯 ASSIGNMENT TABLE DETECTED - FormContainer is working!");
  }

  // FORCE REFRESH TEST - Bypass any potential caching
  console.log("🔄 FORCING FRESH DATA FETCH - No cache allowed!");

  // Clear any potential cached data
  relatedData = {};

  const { userId, sessionClaims } = auth();

  // Get role using same logic as middleware and exam page
  let role = (sessionClaims?.metadata as { role?: string })?.role;

  // If not found in sessionClaims, try getting from user directly (like middleware does)
  if (!role && userId) {
    try {
      const { clerkClient } = await import("@clerk/nextjs/server");
      const user = await clerkClient.users.getUser(userId);
      role = user.publicMetadata.role as string;
    } catch (error) {
      console.log("Error getting user role in FormContainer:", error);
    }
  }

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

  if (type !== "delete") {
    console.log("=== FORM CONTAINER SWITCH DEBUG ===");
    console.log("About to enter switch for table:", table);
    console.log("Switch cases available:", [
      "subject",
      "class",
      "lesson",
      "teacher",
      "student",
      "exam",
      "event",
      "announcement",
      "assignment",
      "parent",
      "result",
      "attendance",
    ]);
  }

  switch (table) {
    case "subject":
      const subjectTeachers = await prisma.teacher.findMany({
        select: { id: true, name: true, surname: true },
      });
      relatedData = { teachers: subjectTeachers };
      break;
    case "class":
      const classGrades = await prisma.grade.findMany({
        select: { id: true, level: true },
      });
      const classTeachers = await prisma.teacher.findMany({
        select: { id: true, name: true, surname: true },
      });
      relatedData = { teachers: classTeachers, grades: classGrades };
      break;
    case "lesson":
      const lessonSubjects = await prisma.subject.findMany({
        select: { id: true, name: true },
      });
      const lessonClasses = await prisma.class.findMany({
        select: { id: true, name: true },
      });
      const lessonTeachers = await prisma.teacher.findMany({
        select: { id: true, name: true, surname: true },
      });
      relatedData = {
        subjects: lessonSubjects,
        classes: lessonClasses,
        teachers: lessonTeachers,
      };
      break;
    case "teacher":
      relatedData = {};
      break;
    case "student":
      const studentGrades = await prisma.grade.findMany({
        select: { id: true, level: true },
      });
      const studentClasses = await prisma.class.findMany({
        include: { _count: { select: { students: true } } },
      });
      relatedData = { grades: studentGrades, classes: studentClasses };
      break;
    case "parent":
      const parentStudents = await prisma.student.findMany({
        select: { id: true, name: true, surname: true },
      });
      relatedData = { students: parentStudents };
      break;
    case "event":
      relatedData.classes = await prisma.class.findMany({
        select: {
          id: true,
          name: true,
        },
      });
      break;
    case "exam":
      const examLessons = await prisma.lesson.findMany({
        where: {
          ...(role === "teacher" ? { teacherId: currentUserId! } : {}),
        },
        include: {
          subject: { select: { name: true } },
          class: { select: { name: true } },
        },
        orderBy: [{ subject: { name: "asc" } }, { class: { name: "asc" } }],
      });
      relatedData = { lessons: examLessons };
      break;
    case "assignment":
      console.log("=== FORM CONTAINER ASSIGNMENT CASE ===");
      console.log("Role:", role);
      console.log("CurrentUserId:", currentUserId);

      const assignmentLessons = await prisma.lesson.findMany({
        where: {
          ...(role === "teacher" ? { teacherId: currentUserId! } : {}),
        },
        include: {
          subject: { select: { name: true } },
          class: { select: { name: true } },
        },
        orderBy: [
          { name: "asc" },
          { subject: { name: "asc" } },
          { class: { name: "asc" } },
        ],
      });
      const assignmentClasses = await prisma.class.findMany({
        select: { id: true, name: true },
      });

      console.log("Assignment lessons fetched:", assignmentLessons.length);
      console.log("Assignment classes fetched:", assignmentClasses.length);

      // Debug relatedData before setting
      console.log(
        "🔍 RELATED DATA BEFORE SETTING:",
        JSON.stringify(relatedData, null, 2),
      );

      relatedData = { lessons: assignmentLessons, classes: assignmentClasses };

      // Debug relatedData after setting
      console.log(
        "🔍 RELATED DATA AFTER SETTING:",
        JSON.stringify(relatedData, null, 2),
      );
      console.log("=== FORM CONTAINER ASSIGNMENT CASE END ===");
      break;
    case "result":
      console.log("=== FORM CONTAINER RESULT DATA FETCH ===");
      console.log("Role:", role);
      console.log("CurrentUserId:", currentUserId);

      let resultStudents: any[];
      if (role === "admin") {
        // Admin can see all students
        resultStudents = await prisma.student.findMany({
          select: { id: true, name: true, surname: true, classId: true },
        });
      } else if (role === "teacher") {
        // Teacher can only see students from their classes
        resultStudents = await prisma.student.findMany({
          where: {
            class: {
              lessons: {
                some: {
                  teacherId: currentUserId!,
                },
              },
            },
          },
          select: { id: true, name: true, surname: true, classId: true },
        });
      } else {
        resultStudents = [];
      }

      const resultExams = await prisma.exam.findMany({
        where:
          role === "teacher"
            ? {
                lesson: {
                  teacherId: currentUserId!,
                },
              }
            : {},
        select: { id: true, title: true },
      });

      console.log("Fetched resultExams:", resultExams);
      console.log("Fetched resultStudents count:", resultStudents.length);

      const resultLessons = await prisma.lesson.findMany({
        where:
          role === "teacher"
            ? {
                teacherId: currentUserId!,
              }
            : {},
        include: {
          subject: { select: { name: true } },
          class: { select: { name: true } },
        },
        orderBy: [{ subject: { name: "asc" } }, { class: { name: "asc" } }],
      });
      const resultAssignments = await prisma.assignment.findMany({
        where:
          role === "teacher"
            ? {
                lesson: {
                  teacherId: currentUserId!,
                },
              }
            : {},
        include: {
          lesson: {
            select: {
              id: true,
              name: true,
              subject: { select: { name: true } },
              class: { select: { name: true } },
            },
          },
        },
      });
      const resultClasses = await prisma.class.findMany({
        where:
          role === "teacher"
            ? {
                lessons: {
                  some: {
                    teacherId: currentUserId!,
                  },
                },
              }
            : {},
        select: { id: true, name: true },
      });

      console.log("Final relatedData for result:", {
        students: resultStudents.length,
        exams: resultExams.length,
        lessons: resultLessons.length,
        assignments: resultAssignments.length,
        classes: resultClasses.length,
      });
      console.log("=== FORM CONTAINER RESULT DATA FETCH END ===");

      relatedData = {
        students: resultStudents,
        exams: resultExams,
        lessons: resultLessons,
        assignments: resultAssignments,
        classes: resultClasses,
      };
      break;
    case "attendance":
      const attendanceStudents = await prisma.student.findMany({
        select: { id: true, name: true, surname: true, classId: true },
      });
      const attendanceLessons = await prisma.lesson.findMany({
        where: {
          ...(role === "teacher" ? { teacherId: currentUserId! } : {}),
        },
        include: {
          subject: { select: { name: true } },
          class: { select: { name: true } },
        },
        orderBy: [{ subject: { name: "asc" } }, { class: { name: "asc" } }],
      });
      const attendanceClasses = await prisma.class.findMany({
        select: { id: true, name: true },
      });
      relatedData = {
        students: attendanceStudents,
        lessons: attendanceLessons,
        classes: attendanceClasses,
      };
      break;
    case "announcement":
      const announcementClasses = await prisma.class.findMany({
        select: { id: true, name: true },
      });
      relatedData = { classes: announcementClasses };
      break;
    default:
      console.log("🚨 DEFAULT CASE HIT - Table:", table);
      break;
  }

  return (
    <div className="">
      <FormModal
        table={table}
        type={type}
        data={data}
        id={id}
        relatedData={relatedData}
      />
    </div>
  );
};
export default FormContainer;
