"use server";

import {
  ClassSchema,
  ExamSchema,
  lessonSchema,
  LessonSchema,
  StudentSchema,
  subjectSchema,
  SubjectSchema,
  teacherSchema,
  TeacherSchema,
} from "./formValidationSchemas";
import prisma from "./prisma";
import { clerkClient } from "@clerk/nextjs/server";

type CurrentState = { success: boolean; error: boolean; message?: string };

export const createSubject = async (
  currentState: CurrentState,
  data: SubjectSchema
) => {
  try {
    await prisma.subject.create({
      data: {
        name: data.name,
        teachers: {
          connect: data.teachers.map((teacherId) => ({ id: teacherId })),
        },
      },
    });

    // revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateSubject = async (
  currentState: CurrentState,
  data: SubjectSchema
) => {
  try {
    await prisma.subject.update({
      where: {
        id: data.id,
      },
      data: {
        name: data.name,
        teachers: {
          set: data.teachers.map((teacherId) => ({ id: teacherId })),
        },
      },
    });

    // revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteSubject = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.subject.delete({
      where: {
        id: parseInt(id),
      },
    });

    // revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createClass = async (
  currentState: CurrentState,
  data: ClassSchema
) => {
  console.log("=== CREATE CLASS SERVER ACTION START ===");
  console.log("Received data:", data);
  console.log("Data type:", typeof data);
  console.log("Data keys:", Object.keys(data));
  
  try {
    console.log("Creating Prisma class...");
    await prisma.class.create({
      data,
    });
    console.log("Prisma class created successfully");

    // revalidatePath("/list/class");
    console.log("=== CREATE CLASS SERVER ACTION END ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== CREATE CLASS ERROR ===");
    console.log("Error:", err);
    console.log("=== CREATE CLASS ERROR END ===");
    return { success: false, error: true };
  }
};

export const updateClass = async (
  currentState: CurrentState,
  data: ClassSchema
) => {
  try {
    await prisma.class.update({
      where: {
        id: data.id,
      },
      data,
    });

    // revalidatePath("/list/class");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createLesson = async (
  currentState: CurrentState,
  data: LessonSchema
) => {
  console.log("=== CREATE LESSON SERVER ACTION START ===");
  console.log("Received data:", data);
  
  try {
    console.log("Creating Prisma lesson...");
    await prisma.lesson.create({
      data: {
        name: data.name,
        day: data.day,
        timeSlot: data.timeSlot,
        subjectId: data.subjectId,
        classId: data.classId,
        teacherId: data.teacherId,
      },
    });
    console.log("Prisma lesson created successfully");

    // revalidatePath("/list/lessons");
    console.log("=== CREATE LESSON SERVER ACTION END ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== CREATE LESSON ERROR ===");
    console.log("Error:", err);
    console.log("=== CREATE LESSON ERROR END ===");
    return { success: false, error: true };
  }
};

export const updateLesson = async (
  currentState: CurrentState,
  data: LessonSchema
) => {
  console.log("=== UPDATE LESSON SERVER ACTION START ===");
  console.log("Received data:", data);
  
  if (!data.id) {
    return { success: false, error: true };
  }

  try {
    console.log("Updating Prisma lesson...");
    await prisma.lesson.update({
      where: {
        id: data.id,
      },
      data: {
        name: data.name,
        day: data.day,
        timeSlot: data.timeSlot,
        subjectId: data.subjectId,
        classId: data.classId,
        teacherId: data.teacherId,
      },
    });
    console.log("Prisma lesson updated successfully");

    // revalidatePath("/list/lessons");
    console.log("=== UPDATE LESSON SERVER ACTION END ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== UPDATE LESSON ERROR ===");
    console.log("Error:", err);
    console.log("=== UPDATE LESSON ERROR END ===");
    return { success: false, error: true };
  }
};

export const deleteLesson = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  console.log("=== DELETE LESSON START ===");
  console.log("Received ID:", id);
  
  try {
    await prisma.lesson.delete({
      where: {
        id: parseInt(id),
      },
    });
    console.log("Lesson deleted successfully");

    // revalidatePath("/list/lessons");
    console.log("=== DELETE LESSON END ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== DELETE LESSON ERROR ===");
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteClass = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.class.delete({
      where: {
        id: parseInt(id),
      },
    });

    // revalidatePath("/list/class");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createTeacher = async (
  currentState: CurrentState,
  data: TeacherSchema
) => {
  console.log("=== CREATE TEACHER SERVER ACTION START ===");
  console.log("Received data:", data);
  console.log("Data type:", typeof data);
  console.log("Data keys:", Object.keys(data));
  
  let clerkUserId: string | null = null;
  
  try {
    console.log("Creating Clerk user...");
    const user = await clerkClient.users.createUser({
      username: data.username,
      password: data.password,
      firstName: data.name,
      lastName: data.surname,
      emailAddress: data.email ? [data.email] : [], // Clerk expects emailAddress as an array
      publicMetadata:{role:"teacher"}
    });
    console.log("Clerk user created:", user.id);
    clerkUserId = user.id;

    console.log("Creating Prisma teacher...");
    await prisma.teacher.create({
      data: {
        id: user.id,
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: typeof data.img === 'string' ? data.img : null,
        bio: data.bio || null, // Professional bio field
        bloodType: data.bloodType,
        sex: data.sex,
        status: data.status || "ACTIVE",
        birthday: new Date(data.birthday), // Convert string to Date object for Prisma
        subjects: {
          connect: data.subjects?.map((subjectId: string) => ({
            id: parseInt(subjectId),
          })),
        },
        classes: {
          connect: data.classes?.map((classId: string) => ({
            id: parseInt(classId),
          })),
        },
      },
    });
    console.log("Prisma teacher created successfully");

    // revalidatePath("/list/teachers");
    console.log("=== CREATE TEACHER SERVER ACTION END ===");
    return { success: true, error: false };
  } catch (err: any) {
    console.log("=== CREATE TEACHER ERROR ===");
    console.log("Error:", err);
    
    // Rollback Clerk user if Prisma creation failed
    if (clerkUserId) {
      try {
        console.log("Rolling back Clerk user:", clerkUserId);
        await clerkClient.users.deleteUser(clerkUserId);
        console.log("Clerk user rolled back successfully");
      } catch (rollbackError) {
        console.log("Failed to rollback Clerk user:", rollbackError);
      }
    }
    
    // Handle specific Prisma errors
    if (err.code === 'P2002') {
      const target = err.meta?.target;
      let errorMessage = "A record with this ";
      if (Array.isArray(target)) {
        errorMessage += target.join(" and ") + " already exists";
      } else {
        errorMessage += "value already exists";
      }
      console.log("Prisma constraint error:", errorMessage);
      return { success: false, error: true, message: errorMessage };
    }
    
    // Handle specific Clerk errors
    if (err.clerkError && err.errors) {
      const errorMessages = err.errors.map((e: any) => e.message).join(", ");
      console.log("Clerk error messages:", errorMessages);
      return { success: false, error: true, message: errorMessages };
    }
    
    console.log("=== CREATE TEACHER ERROR END ===");
    return { success: false, error: true, message: "Failed to create teacher. Please try again." };
  }
};

export const updateTeacher = async (
  currentState: CurrentState,
  data: TeacherSchema
) => {
  console.log("=== UPDATE TEACHER SERVER ACTION START ===");
  console.log("Received data:", data);
  
  if (!data.id) {
    console.log("No teacher ID provided");
    return { success: false, error: true, message: "Teacher ID is required" };
  }
  
  try {
    // First check if the teacher exists in Prisma
    const existingTeacher = await prisma.teacher.findUnique({
      where: { id: data.id },
      include: { subjects: true }
    });
    
    if (!existingTeacher) {
      console.log("Teacher not found in Prisma:", data.id);
      return { success: false, error: true, message: "Teacher not found" };
    }
    
    console.log("Found existing teacher:", existingTeacher);
    
    // Handle image update - delete old Cloudinary image if new one is provided
    if (data.img && data.img !== existingTeacher.img && existingTeacher.img) {
      try {
        const { isCloudinaryUrl, extractPublicIdFromUrl, deleteImageFromCloudinary } = await import("./cloudinary");
        
        if (isCloudinaryUrl(existingTeacher.img)) {
          const publicId = extractPublicIdFromUrl(existingTeacher.img);
          if (publicId) {
            console.log("Deleting old teacher image from Cloudinary:", publicId);
            await deleteImageFromCloudinary(publicId);
            console.log("Old teacher image deleted successfully");
          }
        }
      } catch (error) {
        console.error("Error deleting old teacher image:", error);
        // Continue with update even if image deletion fails
      }
    }
    
    // Check if the ID looks like a Clerk user ID (starts with "user_")
    const isClerkUserId = data.id.startsWith("user_");
    
    if (isClerkUserId) {
      console.log("Updating Clerk user:", data.id);
      try {
        const user = await clerkClient.users.updateUser(data.id, {
          username: data.username,
          ...(data.password && data.password !== "" && { password: data.password }),
          firstName: data.name,
          lastName: data.surname,
        });
        console.log("Clerk user updated successfully");
      } catch (clerkError: any) {
        console.log("Clerk update failed:", clerkError);
        // Continue with Prisma update even if Clerk fails
      }
    } else {
      console.log("ID is not a Clerk user ID, skipping Clerk update");
    }

    console.log("Updating Prisma teacher...");
    const updateData: any = {
      username: data.username,
      name: data.name,
      surname: data.surname,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address,
      img: typeof data.img === 'string' ? data.img : null,
      bio: data.bio || null, // Professional bio field
      bloodType: data.bloodType,
      sex: data.sex,
      status: data.status,
      birthday: new Date(data.birthday),
      subjects: {
        set: data.subjects?.map((subjectId: string) => ({
          id: parseInt(subjectId),
        })) || [],
      },
      classes: {
        set: data.classes?.map((classId: string) => ({
          id: parseInt(classId),
        })) || [],
      },
    };

    await prisma.teacher.update({
      where: {
        id: data.id,
      },
      data: updateData,
    });
    console.log("Prisma teacher updated successfully");

    console.log("=== UPDATE TEACHER SERVER ACTION END ===");
    return { success: true, error: false };
  } catch (err: any) {
    console.log("=== UPDATE TEACHER ERROR ===");
    console.log("Error:", err);
    
    // Handle specific Prisma errors
    if (err.code === 'P2002') {
      const target = err.meta?.target;
      let errorMessage = "A record with this ";
      if (Array.isArray(target)) {
        errorMessage += target.join(" and ") + " already exists";
      } else {
        errorMessage += "value already exists";
      }
      console.log("Prisma constraint error:", errorMessage);
      return { success: false, error: true, message: errorMessage };
    }
    
    // Handle specific Clerk errors
    if (err.clerkError && err.errors) {
      const errorMessages = err.errors.map((e: any) => e.message).join(", ");
      console.log("Clerk error messages:", errorMessages);
      return { success: false, error: true, message: errorMessages };
    }
    
    // Handle user not found error
    if (err.code === 'P2025') {
      return { success: false, error: true, message: "Teacher not found" };
    }
    
    console.log("=== UPDATE TEACHER ERROR END ===");
    return { success: false, error: true, message: "Failed to update teacher. Please try again." };
  }
};

export const deleteTeacher = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  console.log("=== DELETE TEACHER START ===");
  console.log("Received ID:", id);
  
  try {
    // First, get the teacher from Prisma to find the actual Clerk user ID
    const teacher = await prisma.teacher.findUnique({
      where: { id: id },
    });
    
    if (!teacher) {
      console.log("Teacher not found in Prisma with ID:", id);
      return { success: false, error: true, message: "Teacher not found" };
    }
    
    console.log("Found teacher:", teacher);
    console.log("Teacher ID (Clerk user ID):", teacher.id);
    
    // Check if the ID looks like a Clerk user ID (starts with "user_")
    if (teacher.id.startsWith("user_")) {
      console.log("Deleting from Clerk:", teacher.id);
      await clerkClient.users.deleteUser(teacher.id);
    } else {
      console.log("ID doesn't look like Clerk user ID, skipping Clerk deletion");
    }

    console.log("Deleting from Prisma...");
    
    // First delete related lessons to avoid foreign key constraint
    console.log("Deleting related lessons...");
    await prisma.lesson.deleteMany({
      where: {
        teacherId: id,
      },
    });
    
    // Now delete the teacher
    await prisma.teacher.delete({
      where: {
        id: id,
      },
    });
    
    console.log("Teacher and related data deleted successfully");

    // revalidatePath("/list/teachers");
    console.log("=== DELETE TEACHER END ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== DELETE TEACHER ERROR ===");
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateTeacherStatus = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const status = data.get("status") as string;
  
  console.log("=== UPDATE TEACHER STATUS START ===");
  console.log("Teacher ID:", id);
  console.log("New status:", status);
  
  try {
    // Update teacher status in Prisma
    await prisma.teacher.update({
      where: { id: id },
      data: { status: status as any },
    });
    
    console.log("Teacher status updated successfully");
    console.log("=== UPDATE TEACHER STATUS END ===");
    return { success: true, error: false };
  } catch (err: any) {
    console.log("=== UPDATE TEACHER STATUS ERROR ===");
    console.log("Error:", err);
    
    if (err.code === 'P2025') {
      return { success: false, error: true, message: "Teacher not found" };
    }
    
    return { success: false, error: true, message: "Failed to update teacher status" };
  }
};

export const createStudent = async (
  currentState: CurrentState,
  data: StudentSchema
) => {
  console.log("=== CREATE STUDENT SERVER ACTION START ===");
  console.log("Received data:", data);
  console.log("Data type:", typeof data);
  console.log("Data keys:", Object.keys(data));
  
  let clerkUserId: string | null = null;
  
  try {
    console.log("Checking class capacity...");
    const classItem = await prisma.class.findUnique({
      where: { id: data.classId },
      include: { _count: { select: { students: true } } },
    });

    if (classItem && classItem.capacity === classItem._count.students) {
      console.log("Class is full");
      return { success: false, error: true, message: "Class is full. Please choose a different class." };
    }

    console.log("Creating Clerk user...");
    const user = await clerkClient.users.createUser({
      username: data.username,
      password: data.password,
      firstName: data.name,
      lastName: data.surname,
      emailAddress: data.email ? [data.email] : [], // Clerk expects emailAddress as an array
      publicMetadata:{role:"student"}
    });
    console.log("Clerk user created:", user.id);
    clerkUserId = user.id;

    console.log("Creating Prisma student...");
    await prisma.student.create({
      data: {
        id: user.id,
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: typeof data.img === 'string' ? data.img : null,
        bloodType: data.bloodType,
        sex: data.sex,
        status: data.status || "ACTIVE",
        birthday: new Date(data.birthday), // Convert string to Date object for Prisma
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: "temp-parent-id", // Temporary placeholder since parentId is required
      },
    });
    console.log("Prisma student created successfully");

    // revalidatePath("/list/students");
    console.log("=== CREATE STUDENT SERVER ACTION END ===");
    return { success: true, error: false };
  } catch (err: any) {
    console.log("=== CREATE STUDENT ERROR ===");
    console.log("Error:", err);
    
    // Rollback Clerk user if Prisma creation failed
    if (clerkUserId) {
      try {
        console.log("Rolling back Clerk user:", clerkUserId);
        await clerkClient.users.deleteUser(clerkUserId);
        console.log("Clerk user rolled back successfully");
      } catch (rollbackError) {
        console.log("Failed to rollback Clerk user:", rollbackError);
      }
    }
    
    // Handle specific Prisma errors
    if (err.code === 'P2002') {
      const target = err.meta?.target;
      let errorMessage = "A record with this ";
      if (Array.isArray(target)) {
        errorMessage += target.join(" and ") + " already exists";
      } else {
        errorMessage += "value already exists";
      }
      console.log("Prisma constraint error:", errorMessage);
      return { success: false, error: true, message: errorMessage };
    }
    
    // Handle specific Clerk errors
    if (err.clerkError && err.errors) {
      const errorMessages = err.errors.map((e: any) => e.message).join(", ");
      console.log("Clerk error messages:", errorMessages);
      return { success: false, error: true, message: errorMessages };
    }
    
    console.log("=== CREATE STUDENT ERROR END ===");
    return { success: false, error: true, message: "Failed to create student. Please try again." };
  }
};

export const updateStudent = async (
  currentState: CurrentState,
  data: StudentSchema
) => {
  if (!data.id) {
    return { success: false, error: true };
  }
  try {
    const user = await clerkClient.users.updateUser(data.id, {
      username: data.username,
      ...(data.password !== "" && { password: data.password }),
      firstName: data.name,
      lastName: data.surname,
    });

    await prisma.student.update({
      where: {
        id: data.id,
      },
      data: {
        ...(data.password !== "" && { password: data.password }),
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: typeof data.img === 'string' ? data.img : null,
        bloodType: data.bloodType,
        sex: data.sex,
        status: data.status,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId || undefined,
      },
    });
    // revalidatePath("/list/students");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteStudent = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  console.log("=== DELETE STUDENT START ===");
  console.log("Received ID:", id);
  
  try {
    // First, get the student from Prisma to find the actual Clerk user ID
    const student = await prisma.student.findUnique({
      where: { id: id },
    });
    
    if (!student) {
      console.log("Student not found in Prisma with ID:", id);
      return { success: false, error: true, message: "Student not found" };
    }
    
    console.log("Found student:", student);
    console.log("Student ID (Clerk user ID):", student.id);
    
    // Check if the ID looks like a Clerk user ID (starts with "user_")
    if (student.id.startsWith("user_")) {
      console.log("Deleting from Clerk:", student.id);
      await clerkClient.users.deleteUser(student.id);
    } else {
      console.log("ID doesn't look like Clerk user ID, skipping Clerk deletion");
    }

    console.log("Deleting from Prisma...");
    
    // First delete related results to avoid foreign key constraint
    console.log("Deleting related results...");
    await prisma.result.deleteMany({
      where: {
        studentId: id,
      },
    });
    
    // Delete related attendance records
    console.log("Deleting related attendance records...");
    await prisma.attendance.deleteMany({
      where: {
        studentId: id,
      },
    });
    
    // Now delete the student
    await prisma.student.delete({
      where: {
        id: id,
      },
    });
    
    console.log("Student and all related data deleted successfully");

    // revalidatePath("/list/students");
    console.log("=== DELETE STUDENT END ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== DELETE STUDENT ERROR ===");
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateStudentStatus = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  const status = data.get("status") as string;
  
  console.log("=== UPDATE STUDENT STATUS START ===");
  console.log("Student ID:", id);
  console.log("New status:", status);
  
  try {
    // Update student status in Prisma
    await prisma.student.update({
      where: { id: id },
      data: { status: status as any },
    });
    
    console.log("Student status updated successfully");
    console.log("=== UPDATE STUDENT STATUS END ===");
    return { success: true, error: false };
  } catch (err: any) {
    console.log("=== UPDATE STUDENT STATUS ERROR ===");
    console.log("Error:", err);
    
    if (err.code === 'P2025') {
      return { success: false, error: true, message: "Student not found" };
    }
    
    return { success: false, error: true, message: "Failed to update student status" };
  }
};

export const createExam = async (
  currentState: CurrentState,
  data: ExamSchema
) => {
  console.log("=== CREATE EXAM SERVER ACTION START ===");
  console.log("Received data:", data);
  
  // const { userId, sessionClaims } = auth();
  // const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    // if (role === "teacher") {
    //   const teacherLesson = await prisma.lesson.findFirst({
    //     where: {
    //       teacherId: userId!,
    //       id: data.lessonId,
    //     },
    //   });

    //   if (!teacherLesson) {
    //     return { success: false, error: true };
    //   }
    // }

    console.log("Creating Prisma exam...");
    await prisma.exam.create({
      data: {
        title: data.title,
        startTime: data.startTime,
        endTime: data.endTime,
        lessonId: data.lessonId,
      },
    });
    console.log("Prisma exam created successfully");

    // revalidatePath("/list/subjects");
    console.log("=== CREATE EXAM SERVER ACTION END ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== CREATE EXAM ERROR ===");
    console.log("Error:", err);
    console.log("=== CREATE EXAM ERROR END ===");
    return { success: false, error: true };
  }
};

export const updateExam = async (
  currentState: CurrentState,
  data: ExamSchema
) => {
  console.log("=== UPDATE EXAM SERVER ACTION START ===");
  console.log("Received data:", data);
  
  // const { userId, sessionClaims } = auth();
  // const role = (sessionClaims?.metadata as { role?: string })?.role;

  if (!data.id) {
    console.log("No exam ID provided");
    return { success: false, error: true };
  }

  try {
    // if (role === "teacher") {
    //   const teacherLesson = await prisma.lesson.findFirst({
    //     where: {
    //       teacherId: userId!,
    //       id: data.lessonId,
    //     },
    //   });

    //   if (!teacherLesson) {
    //     return { success: false, error: true };
    //   }
    // }

    console.log("Updating Prisma exam...");
    await prisma.exam.update({
      where: {
        id: data.id,
      },
      data: {
        title: data.title,
        startTime: data.startTime,
        endTime: data.endTime,
        lessonId: data.lessonId,
      },
    });
    console.log("Prisma exam updated successfully");

    // revalidatePath("/list/subjects");
    console.log("=== UPDATE EXAM SERVER ACTION END ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== UPDATE EXAM ERROR ===");
    console.log("Error:", err);
    console.log("=== UPDATE EXAM ERROR END ===");
    return { success: false, error: true };
  }
};

export const deleteExam = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  console.log("=== DELETE EXAM SERVER ACTION START ===");
  console.log("Deleting exam with ID:", id);

  // const { userId, sessionClaims } = auth();
  // const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    console.log("Deleting Prisma exam...");
    await prisma.exam.delete({
      where: {
        id: parseInt(id),
        // ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
      },
    });
    console.log("Prisma exam deleted successfully");

    // revalidatePath("/list/subjects");
    console.log("=== DELETE EXAM SERVER ACTION END ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== DELETE EXAM ERROR ===");
    console.log("Error:", err);
    console.log("=== DELETE EXAM ERROR END ===");
    return { success: false, error: true };
  }
};

// EVENT ACTIONS
export const createEvent = async (
  currentState: CurrentState,
  data: FormData
) => {
  console.log("=== CREATE EVENT SERVER ACTION START ===");
  console.log("Form data:", Object.fromEntries(data.entries()));
  
  const title = data.get("title") as string;
  const description = data.get("description") as string;
  const startTime = data.get("startTime") as string;
  const endTime = data.get("endTime") as string;
  const classId = data.get("classId") as string;

  try {
    const createData: any = {
      title,
      description,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
    };
    
    if (classId && classId !== "") {
      createData.class = { connect: { id: parseInt(classId) } };
    }
    
    await prisma.event.create({
      data: createData,
    });

    console.log("=== CREATE EVENT SUCCESS ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== CREATE EVENT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true };
  }
};

export const updateEvent = async (
  currentState: CurrentState,
  data: FormData
) => {
  console.log("=== UPDATE EVENT SERVER ACTION START ===");
  
  const id = data.get("id") as string;
  const title = data.get("title") as string;
  const description = data.get("description") as string;
  const startTime = data.get("startTime") as string;
  const endTime = data.get("endTime") as string;
  const classId = data.get("classId") as string;

  try {
    const updateData: any = {
      title,
      description,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
    };
    
    if (classId && classId !== "") {
      updateData.class = { connect: { id: parseInt(classId) } };
    }
    
    await prisma.event.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    console.log("=== UPDATE EVENT SUCCESS ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== UPDATE EVENT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true };
  }
};

export const deleteEvent = async (
  currentState: CurrentState,
  data: FormData
) => {
  console.log("=== DELETE EVENT SERVER ACTION START ===");
  
  const id = data.get("id") as string;

  try {
    await prisma.event.delete({
      where: {
        id: parseInt(id),
      },
    });

    console.log("=== DELETE EVENT SUCCESS ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== DELETE EVENT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true };
  }
};

// ANNOUNCEMENT ACTIONS
export const createAnnouncement = async (
  currentState: CurrentState,
  data: FormData
) => {
  console.log("=== CREATE ANNOUNCEMENT SERVER ACTION START ===");
  console.log("Form data:", Object.fromEntries(data.entries()));
  
  const title = data.get("title") as string;
  const description = data.get("description") as string;
  const date = data.get("date") as string;
  const classId = data.get("classId") as string;

  try {
    const createData: any = {
      title,
      description,
      date: new Date(date),
    };
    
    if (classId && classId !== "") {
      createData.class = { connect: { id: parseInt(classId) } };
    }
    
    await prisma.announcement.create({
      data: createData,
    });

    console.log("=== CREATE ANNOUNCEMENT SUCCESS ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== CREATE ANNOUNCEMENT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true };
  }
};

export const updateAnnouncement = async (
  currentState: CurrentState,
  data: FormData
) => {
  console.log("=== UPDATE ANNOUNCEMENT SERVER ACTION START ===");
  
  const id = data.get("id") as string;
  const title = data.get("title") as string;
  const description = data.get("description") as string;
  const date = data.get("date") as string;
  const classId = data.get("classId") as string;

  try {
    const updateData: any = {
      title,
      description,
      date: new Date(date),
    };
    
    if (classId && classId !== "") {
      updateData.class = { connect: { id: parseInt(classId) } };
    }
    
    await prisma.announcement.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    console.log("=== UPDATE ANNOUNCEMENT SUCCESS ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== UPDATE ANNOUNCEMENT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true };
  }
};

export const deleteAnnouncement = async (
  currentState: CurrentState,
  data: FormData
) => {
  console.log("=== DELETE ANNOUNCEMENT SERVER ACTION START ===");
  
  const id = data.get("id") as string;

  try {
    await prisma.announcement.delete({
      where: {
        id: parseInt(id),
      },
    });

    console.log("=== DELETE ANNOUNCEMENT SUCCESS ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== DELETE ANNOUNCEMENT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true };
  }
};
