"use server";

import {
  ClassSchema,
  ExamSchema,
  lessonSchema,
  LessonSchema,
  parentSchema,
  ParentSchema,
  ResultSchema,
  StudentSchema,
  subjectSchema,
  SubjectSchema,
  teacherSchema,
  TeacherSchema,
  attendanceSchema,
  AttendanceSchema,
} from "./formValidationSchemas";
import prisma from "./prisma";
import { clerkClient } from "@clerk/nextjs/server";
import { sendTeacherCredentials } from "./email";

type CurrentState = { success: boolean; error: boolean; message?: string };

export const getStudentRelatedData = async () => {
  try {
    const studentGrades = await prisma.grade.findMany({
      select: { id: true, level: true },
    });
    const studentClasses = await prisma.class.findMany({
      include: { _count: { select: { students: true } } },
    });
    
    return { classes: studentClasses, grades: studentGrades };
  } catch (error) {
    console.error("Error fetching student related data:", error);
    return { classes: [], grades: [] };
  }
};

export const getTeacherRelatedData = async () => {
  try {
    const subjects = await prisma.subject.findMany({
      select: { id: true, name: true },
    });
    const classes = await prisma.class.findMany({
      select: { id: true, name: true },
    });
    
    return { subjects, classes };
  } catch (error) {
    console.error("Error fetching teacher related data:", error);
    return { subjects: [], classes: [] };
  }
};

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
      data: {
        name: data.name,
        capacity: data.capacity,
        gradeId: data.gradeId,
        supervisorId: data.supervisorId || undefined,
      },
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

    // Send email with credentials to teacher
    if (data.email && data.email.trim() !== "") {
      try {
        console.log("Sending teacher credentials email...");
        await sendTeacherCredentials({
          email: data.email!,
          username: data.username,
          password: data.password || "N/A",
        });
        console.log("Teacher credentials email sent successfully");
      } catch (emailError) {
        console.error("Failed to send teacher credentials email:", emailError);
        // Don't fail the teacher creation if email fails, just log it
      }
    }

    // revalidatePath("/list/teachers");
    console.log("=== CREATE TEACHER SERVER ACTION END ===");
    return { success: true, error: false, message: "Teacher created successfully" };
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
  console.log("Data type:", typeof data);
  console.log("Data keys:", Object.keys(data));
  
  if (!data.id) {
    console.log("No teacher ID provided");
    return { success: false, error: true, message: "Teacher ID is required" };
  }

  try {
    // Get current teacher data to compare what changed
    console.log("Looking for teacher with ID:", data.id);
    const currentTeacher = await prisma.teacher.findUnique({
      where: { id: data.id },
      include: { subjects: true, classes: true }
    });

    if (!currentTeacher) {
      console.log("Teacher not found with ID:", data.id);
      return { success: false, error: true, message: "Teacher not found" };
    }

    console.log("Current teacher data:", currentTeacher);

    // Prepare update data - only include fields that actually changed
    const clerkUpdateData: any = {};
    const prismaUpdateData: any = {};

    // Check each field and only include if it changed
    if (data.username !== currentTeacher.username) {
      console.log("Username changed from", currentTeacher.username, "to", data.username);
      clerkUpdateData.username = data.username;
      prismaUpdateData.username = data.username;
    }

    if (data.name !== currentTeacher.name) {
      console.log("Name changed from", currentTeacher.name, "to", data.name);
      clerkUpdateData.firstName = data.name;
      prismaUpdateData.name = data.name;
    }

    if (data.surname !== currentTeacher.surname) {
      console.log("Surname changed from", currentTeacher.surname, "to", data.surname);
      clerkUpdateData.lastName = data.surname;
      prismaUpdateData.surname = data.surname;
    }

    // Only update password if provided and not empty
    if (data.password && data.password.trim() !== "") {
      console.log("Password provided for update");
      clerkUpdateData.password = data.password;
      // Note: Password is NOT stored in Prisma, only in Clerk
    }

    // Update other fields only if they changed
    if (data.email !== currentTeacher.email) {
      console.log("Email changed from", currentTeacher.email, "to", data.email);
      prismaUpdateData.email = data.email || null;
    }

    if (data.phone !== currentTeacher.phone) {
      console.log("Phone changed from", currentTeacher.phone, "to", data.phone);
      prismaUpdateData.phone = data.phone || null;
    }

    if (data.address !== currentTeacher.address) {
      console.log("Address changed from", currentTeacher.address, "to", data.address);
      prismaUpdateData.address = data.address;
    }

    if (data.bio !== currentTeacher.bio) {
      console.log("Bio changed from", currentTeacher.bio, "to", data.bio);
      prismaUpdateData.bio = data.bio || null;
    }

    if (data.bloodType !== currentTeacher.bloodType) {
      console.log("BloodType changed from", currentTeacher.bloodType, "to", data.bloodType);
      prismaUpdateData.bloodType = data.bloodType;
    }

    if (data.sex !== currentTeacher.sex) {
      console.log("Sex changed from", currentTeacher.sex, "to", data.sex);
      prismaUpdateData.sex = data.sex;
    }

    if (data.status !== currentTeacher.status) {
      console.log("Status changed from", currentTeacher.status, "to", data.status);
      prismaUpdateData.status = data.status;
    }

    if (new Date(data.birthday).getTime() !== new Date(currentTeacher.birthday).getTime()) {
      console.log("Birthday changed from", currentTeacher.birthday, "to", data.birthday);
      prismaUpdateData.birthday = new Date(data.birthday);
    }

    // Handle subjects update (compare arrays)
    const currentSubjectIds = currentTeacher.subjects.map((s: any) => s.id);
    const newSubjectIds = data.subjects?.map((s: any) => parseInt(s)) || [];
    if (JSON.stringify(currentSubjectIds.sort()) !== JSON.stringify(newSubjectIds.sort())) {
      console.log("Subjects changed from", currentSubjectIds, "to", newSubjectIds);
      prismaUpdateData.subjects = {
        set: newSubjectIds.map((id: any) => ({ id })),
      };
    }

    // Handle classes update (compare arrays)
    const currentClassIds = currentTeacher.classes.map((c: any) => c.id);
    const newClassIds = data.classes?.map((c: any) => parseInt(c)) || [];
    if (JSON.stringify(currentClassIds.sort()) !== JSON.stringify(newClassIds.sort())) {
      console.log("Classes changed from", currentClassIds, "to", newClassIds);
      prismaUpdateData.classes = {
        set: newClassIds.map((id: any) => ({ id })),
      };
    }

    // Handle image update
    if (typeof data.img === 'string' && data.img !== currentTeacher.img) {
      console.log("Image changed from", currentTeacher.img, "to", data.img);
      prismaUpdateData.img = data.img;
    }

    console.log("Clerk update data:", clerkUpdateData);
    console.log("Prisma update data:", prismaUpdateData);

    // Update Clerk user if there are changes
    if (Object.keys(clerkUpdateData).length > 0 && (data.id.startsWith("user_") || data.id.startsWith("teacher_"))) {
      console.log("Updating Clerk user...");
      await clerkClient.users.updateUser(data.id, clerkUpdateData);
      console.log("Clerk user updated successfully");
    }

    // Update Prisma teacher if there are changes
    if (Object.keys(prismaUpdateData).length > 0) {
      console.log("Updating Prisma teacher...");
      await prisma.teacher.update({
        where: { id: data.id },
        data: prismaUpdateData,
      });
      console.log("Prisma teacher updated successfully");
    } else {
      console.log("No changes detected in teacher data");
    }

    console.log("=== UPDATE TEACHER SERVER ACTION END ===");
    return { success: true, error: false, message: "Teacher updated successfully" };
  } catch (err: any) {
    console.log("=== UPDATE TEACHER ERROR ===");
    console.log("Error:", err);
    console.log("Error type:", typeof err);
    console.log("Error message:", err.message);
    console.log("Error code:", err.code);
    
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
    
    console.log("=== UPDATE TEACHER ERROR END ===");
    return { success: false, error: true, message: `Failed to update teacher: ${err.message || 'Unknown error'}` };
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
        parentId: data.parentId || null, // Make parentId optional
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
  console.log("=== UPDATE STUDENT SERVER ACTION START ===");
  console.log("Received data:", data);
  console.log("Data type:", typeof data);
  console.log("Data keys:", Object.keys(data));
  
  if (!data.id) {
    console.log("No student ID provided");
    return { success: false, error: true, message: "Student ID is required" };
  }

  try {
    // Get current student data to compare what changed
    console.log("Looking for student with ID:", data.id);
    const currentStudent = await prisma.student.findUnique({
      where: { id: data.id },
      include: { class: true, grade: true }
    });

    if (!currentStudent) {
      console.log("Student not found with ID:", data.id);
      // Let's check what students exist
      const allStudents = await prisma.student.findMany({
        select: { id: true, username: true, name: true }
      });
      console.log("All students in database:", allStudents);
      return { success: false, error: true, message: "Student not found" };
    }

    console.log("Current student data:", currentStudent);

    // Prepare update data - only include fields that actually changed
    const clerkUpdateData: any = {};
    const prismaUpdateData: any = {};

    // Check each field and only include if it changed
    if (data.username !== currentStudent.username) {
      console.log("Username changed from", currentStudent.username, "to", data.username);
      clerkUpdateData.username = data.username;
      prismaUpdateData.username = data.username;
    }

    if (data.name !== currentStudent.name) {
      console.log("Name changed from", currentStudent.name, "to", data.name);
      clerkUpdateData.firstName = data.name;
      prismaUpdateData.name = data.name;
    }

    if (data.surname !== currentStudent.surname) {
      console.log("Surname changed from", currentStudent.surname, "to", data.surname);
      clerkUpdateData.lastName = data.surname;
      prismaUpdateData.surname = data.surname;
    }

    // Only update password if provided and not empty
    if (data.password && data.password.trim() !== "") {
      console.log("Password provided for update");
      clerkUpdateData.password = data.password;
      // Note: Password is NOT stored in Prisma, only in Clerk
    }

    // Update other fields only if they changed
    if (data.email !== currentStudent.email) {
      console.log("Email changed from", currentStudent.email, "to", data.email);
      prismaUpdateData.email = data.email || null;
    }

    if (data.phone !== currentStudent.phone) {
      console.log("Phone changed from", currentStudent.phone, "to", data.phone);
      prismaUpdateData.phone = data.phone || null;
    }

    if (data.address !== currentStudent.address) {
      console.log("Address changed from", currentStudent.address, "to", data.address);
      prismaUpdateData.address = data.address;
    }

    if (data.bloodType !== currentStudent.bloodType) {
      console.log("BloodType changed from", currentStudent.bloodType, "to", data.bloodType);
      prismaUpdateData.bloodType = data.bloodType;
    }

    if (data.sex !== currentStudent.sex) {
      console.log("Sex changed from", currentStudent.sex, "to", data.sex);
      prismaUpdateData.sex = data.sex;
    }

    if (data.status !== currentStudent.status) {
      console.log("Status changed from", currentStudent.status, "to", data.status);
      prismaUpdateData.status = data.status;
    }

    if (new Date(data.birthday).getTime() !== new Date(currentStudent.birthday).getTime()) {
      console.log("Birthday changed from", currentStudent.birthday, "to", data.birthday);
      prismaUpdateData.birthday = new Date(data.birthday);
    }

    if (data.gradeId !== currentStudent.gradeId) {
      console.log("GradeId changed from", currentStudent.gradeId, "to", data.gradeId);
      prismaUpdateData.gradeId = data.gradeId;
    }

    if (data.classId !== currentStudent.classId) {
      console.log("ClassId changed from", currentStudent.classId, "to", data.classId);
      prismaUpdateData.classId = data.classId;
    }

    // Handle image update
    if (typeof data.img === 'string' && data.img !== currentStudent.img) {
      console.log("Image changed from", currentStudent.img, "to", data.img);
      prismaUpdateData.img = data.img;
    }

    console.log("Clerk update data:", clerkUpdateData);
    console.log("Prisma update data:", prismaUpdateData);

    // Update Clerk user if there are changes
    if (Object.keys(clerkUpdateData).length > 0) {
      console.log("Updating Clerk user...");
      await clerkClient.users.updateUser(data.id, clerkUpdateData);
      console.log("Clerk user updated successfully");
    }

    // Update Prisma student if there are changes
    if (Object.keys(prismaUpdateData).length > 0) {
      console.log("Updating Prisma student...");
      await prisma.student.update({
        where: { id: data.id },
        data: prismaUpdateData,
      });
      console.log("Prisma student updated successfully");
    } else {
      console.log("No changes detected in student data");
    }

    console.log("=== UPDATE STUDENT SERVER ACTION END ===");
    return { success: true, error: false, message: "Student updated successfully" };
  } catch (err: any) {
    console.log("=== UPDATE STUDENT ERROR ===");
    console.log("Error:", err);
    console.log("Error type:", typeof err);
    console.log("Error message:", err.message);
    console.log("Error code:", err.code);
    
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
    
    console.log("=== UPDATE STUDENT ERROR END ===");
    return { success: false, error: true, message: `Failed to update student: ${err.message || 'Unknown error'}` };
  }
};

export const cleanupOldStudents = async () => {
  console.log("=== CLEANUP OLD STUDENTS START ===");
  
  try {
    // Get all students with username-based IDs (old format)
    const oldStudents = await prisma.student.findMany({
      where: {
        id: {
          startsWith: "student"
        }
      },
      select: { id: true, username: true }
    });

    console.log("Found old students:", oldStudents);

    if (oldStudents.length === 0) {
      console.log("No old students found");
      return { success: true, message: "No old students to clean up", deletedCount: 0 };
    }

    const oldStudentIds = oldStudents.map(s => s.id);
    console.log("Old student IDs to delete:", oldStudentIds);

    // Delete related records in correct order to avoid foreign key constraints
    
    // 1. Delete attendance records
    let attendanceDeleted = 0;
    try {
      const attendanceDelete = await prisma.attendance.deleteMany({
        where: {
          studentId: {
            in: oldStudentIds
          }
        }
      });
      attendanceDeleted = attendanceDelete.count;
      console.log("Deleted attendance records:", attendanceDeleted);
    } catch (err) {
      console.log("No attendance table or no attendance records to delete");
    }

    // 2. Delete exam results
    let resultsDeleted = 0;
    try {
      const resultDelete = await prisma.result.deleteMany({
        where: {
          studentId: {
            in: oldStudentIds
          }
        }
      });
      resultsDeleted = resultDelete.count;
      console.log("Deleted result records:", resultsDeleted);
    } catch (err) {
      console.log("No result table or no result records to delete");
    }

    // 3. Finally delete the students
    const studentDelete = await prisma.student.deleteMany({
      where: {
        id: {
          in: oldStudentIds
        }
      }
    });
    console.log("Deleted student records:", studentDelete.count);

    console.log("=== CLEANUP OLD STUDENTS END ===");
    
    return { 
      success: true, 
      message: `Successfully cleaned up ${studentDelete.count} old students and their related records`,
      deletedCount: studentDelete.count,
      details: {
        attendance: attendanceDeleted,
        results: resultsDeleted,
        students: studentDelete.count
      }
    };

  } catch (error: any) {
    console.log("=== CLEANUP ERROR ===");
    console.log("Error:", error);
    console.log("=== CLEANUP ERROR END ===");
    
    return { 
      success: false, 
      message: `Failed to cleanup old students: ${error.message}`,
      error: error.message
    };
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
  console.log("Form data received");
  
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
  console.log("Form data received");
  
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

export const createParent = async (
  currentState: CurrentState,
  data: ParentSchema
) => {
  console.log("=== CREATE PARENT SERVER ACTION START ===");
  console.log("Received data:", data);
  
  try {
    console.log("Creating Prisma parent...");
    const parent = await prisma.parent.create({
      data: {
        id: data.username, // Use username as ID since it's required and unique
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone,
        address: data.address,
        students: data.students ? {
          connect: data.students.map((studentId) => ({
            id: studentId,
          })),
        } : undefined,
      },
    });
    console.log("Prisma parent created successfully:", parent.id);

    return { success: true, error: false, message: "Parent created successfully" };
  } catch (err: any) {
    console.log("=== CREATE PARENT ERROR ===");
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
    
    console.log("=== CREATE PARENT ERROR END ===");
    return { success: false, error: true, message: "Failed to create parent. Please try again." };
  }
};

export const updateParent = async (
  currentState: CurrentState,
  data: ParentSchema
) => {
  console.log("=== UPDATE PARENT SERVER ACTION START ===");
  console.log("Received data:", data);
  
  if (!data.id) {
    return { success: false, error: true, message: "Parent ID is required for update" };
  }
  
  try {
    console.log("Updating Prisma parent...");
    const parent = await prisma.parent.update({
      where: {
        id: data.id,
      },
      data: {
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone,
        address: data.address,
        students: data.students ? {
          set: data.students.map((studentId) => ({
            id: studentId,
          })),
        } : {
          set: [],
        },
      },
    });
    console.log("Prisma parent updated successfully:", parent.id);

    return { success: true, error: false, message: "Parent updated successfully" };
  } catch (err: any) {
    console.log("=== UPDATE PARENT ERROR ===");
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
    
    console.log("=== UPDATE PARENT ERROR END ===");
    return { success: false, error: true, message: "Failed to update parent. Please try again." };
  }
};

export const deleteParent = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  console.log("=== DELETE PARENT SERVER ACTION START ===");
  console.log("Deleting parent with ID:", id);
  
  try {
    await prisma.parent.delete({
      where: {
        id: id,
      },
    });

    console.log("=== DELETE PARENT SUCCESS ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== DELETE PARENT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true };
  }
};

export const createResult = async (
  currentState: CurrentState,
  data: ResultSchema
) => {
  console.log("=== CREATE RESULT SERVER ACTION START ===");
  console.log("Received data:", data);
  
  try {
    console.log("Creating Prisma result...");
    const result = await prisma.result.create({
      data: {
        score: data.score,
        studentId: data.studentId,
        examId: data.examId,
        assignmentId: data.assignmentId,
      },
    });
    console.log("Prisma result created successfully:", result.id);
    
    console.log("=== CREATE RESULT SERVER ACTION END ===");
    return { success: true, error: false, message: "Result created successfully" };
  } catch (err) {
    console.log("=== CREATE RESULT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true, message: "Failed to create result" };
  }
};

export const updateResult = async (
  currentState: CurrentState,
  data: ResultSchema
) => {
  console.log("=== UPDATE RESULT SERVER ACTION START ===");
  console.log("Received data:", data);
  
  if (!data.id) {
    return { success: false, error: true, message: "Result ID is required for update" };
  }
  
  try {
    console.log("Updating Prisma result...");
    const result = await prisma.result.update({
      where: {
        id: data.id,
      },
      data: {
        score: data.score,
        studentId: data.studentId,
        examId: data.examId,
        assignmentId: data.assignmentId,
      },
    });
    console.log("Prisma result updated successfully:", result.id);
    
    console.log("=== UPDATE RESULT SERVER ACTION END ===");
    return { success: true, error: false, message: "Result updated successfully" };
  } catch (err) {
    console.log("=== UPDATE RESULT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true, message: "Failed to update result" };
  }
};

export const deleteResult = async (
  currentState: CurrentState,
  data: FormData
) => {
  console.log("=== DELETE RESULT SERVER ACTION START ===");
  const id = data.get("id") as string;
  
  try {
    console.log("Deleting Prisma result with ID:", id);
    await prisma.result.delete({
      where: {
        id: parseInt(id),
      },
    });
    
    console.log("=== DELETE RESULT SUCCESS ===");
    return { success: true, error: false };
  } catch (err) {
    console.log("=== DELETE RESULT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true };
  }
};

export const createAttendance = async (
  currentState: CurrentState,
  data: AttendanceSchema
) => {
  console.log("=== CREATE ATTENDANCE SERVER ACTION START ===");
  console.log("Received data:", data);
  
  if (!data.classId) {
    return { success: false, error: true, message: "Class is required for attendance" };
  }
  
  try {
    // Find a default lesson for this class
    let lessonId = data.lessonId;
    if (!lessonId) {
      const defaultLesson = await prisma.lesson.findFirst({
        where: { classId: data.classId },
        orderBy: { id: 'asc' }
      });
      
      if (!defaultLesson) {
        return { success: false, error: true, message: "No lessons found for this class. Please create a lesson first." };
      }
      
      lessonId = defaultLesson.id;
      console.log("Using default lesson:", lessonId);
    }
    
    console.log("Creating Prisma attendance...");
    const attendance = await prisma.attendance.create({
      data: {
        date: new Date(data.date),
        present: data.present,
        studentId: data.studentId,
        lessonId: lessonId,
      },
    });
    console.log("Prisma attendance created successfully:", attendance.id);
    
    console.log("=== CREATE ATTENDANCE SERVER ACTION END ===");
    return { success: true, error: false, message: "Attendance created successfully" };
  } catch (err) {
    console.log("=== CREATE ATTENDANCE ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true, message: "Failed to create attendance" };
  }
};

export const updateAttendance = async (
  currentState: CurrentState,
  data: AttendanceSchema
) => {
  console.log("=== UPDATE ATTENDANCE SERVER ACTION START ===");
  console.log("Received data:", data);
  
  if (!data.id) {
    return { success: false, error: true, message: "Attendance ID is required for update" };
  }
  
  try {
    // Get existing attendance to preserve lessonId if not provided
    const existingAttendance = await prisma.attendance.findUnique({
      where: { id: data.id }
    });
    
    if (!existingAttendance) {
      return { success: false, error: true, message: "Attendance record not found" };
    }
    
    // Use existing lessonId if not provided in update data
    const lessonId = data.lessonId || existingAttendance.lessonId;
    
    console.log("Updating Prisma attendance...");
    const attendance = await prisma.attendance.update({
      where: {
        id: data.id,
      },
      data: {
        date: new Date(data.date),
        present: data.present,
        studentId: data.studentId,
        lessonId: lessonId,
      },
    });
    console.log("Prisma attendance updated successfully:", attendance.id);
    
    console.log("=== UPDATE ATTENDANCE SERVER ACTION END ===");
    return { success: true, error: false, message: "Attendance updated successfully" };
  } catch (err) {
    console.log("=== UPDATE ATTENDANCE ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true, message: "Failed to update attendance" };
  }
};

export const deleteAttendance = async (
  currentState: CurrentState,
  data: FormData
) => {
  console.log("=== DELETE ATTENDANCE SERVER ACTION START ===");
  const id = data.get("id") as string;
  
  try {
    console.log("Deleting Prisma attendance with ID:", id);
    await prisma.attendance.delete({
      where: {
        id: parseInt(id),
      },
    });
    console.log("Prisma attendance deleted successfully");
    
    console.log("=== DELETE ATTENDANCE SERVER ACTION END ===");
    return { success: true, error: false, message: "Attendance deleted successfully" };
  } catch (err) {
    console.log("=== DELETE ATTENDANCE ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true, message: "Failed to delete attendance" };
  }
};

export const deleteAssignment = async (
  currentState: CurrentState,
  data: FormData
) => {
  console.log("=== DELETE ASSIGNMENT SERVER ACTION START ===");
  const id = data.get("id") as string;
  
  try {
    console.log("Deleting Prisma assignment with ID:", id);
    await prisma.assignment.delete({
      where: {
        id: parseInt(id),
      },
    });
    console.log("Prisma assignment deleted successfully");
    
    console.log("=== DELETE ASSIGNMENT SERVER ACTION END ===");
    return { success: true, error: false, message: "Assignment deleted successfully" };
  } catch (err) {
    console.log("=== DELETE ASSIGNMENT ERROR ===");
    console.log("Error:", err);
    return { success: false, error: true, message: "Failed to delete assignment" };
  }
};
