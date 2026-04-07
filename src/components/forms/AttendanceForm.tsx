"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  attendanceSchema,
  AttendanceSchema,
} from "@/lib/formValidationSchemas";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { createAttendance, updateAttendance } from "@/lib/actions";
import InputField from "../InputField";
import { toast } from "react-toastify";

const AttendanceForm = ({
  type,
  data,
  closeModal,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  closeModal: () => void;
  relatedData?: { students?: any[]; lessons?: any[]; classes?: any[] };
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
    watch,
  } = useForm<AttendanceSchema>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: {
      present: true,
      date: new Date().toISOString().split("T")[0],
    },
  });

  // State for dependent dropdowns
  const [selectedClassId, setSelectedClassId] = useState<
    string | number | undefined
  >(undefined);
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);

  // Watch for changes
  const watchedDate = watch("date");
  const watchedClassId = watch("classId");
  const watchedPresent = watch("present");

  // Filter students based on selected class
  useEffect(() => {
    console.log("=== DEPENDENT FILTERING DEBUG ===");
    console.log("Selected class ID:", selectedClassId);
    console.log("Watched class ID:", watchedClassId);
    console.log("Related data students:", relatedData?.students?.length);
    console.log("Related data classes:", relatedData?.classes?.length);

    // Use either watchedClassId or selectedClassId (for updates)
    const activeClassId = watchedClassId || selectedClassId;

    if (activeClassId) {
      // Filter students for selected class
      const classStudents =
        relatedData?.students?.filter(
          (student: any) =>
            student.classId ===
            (typeof activeClassId === "string"
              ? parseInt(activeClassId)
              : activeClassId),
        ) || [];
      setFilteredStudents(classStudents);
      console.log("Filtered students:", classStudents.length);
      console.log(
        "Filtered student IDs:",
        classStudents.map((s) => s.id),
      );
      console.log("Target studentId:", data?.studentId);
      console.log(
        "Target student exists in filtered:",
        classStudents.some((s) => s.id === data?.studentId),
      );

      // Only reset student selection if this is NOT an update operation
      // For updates, preserve the existing studentId
      if (type !== "update") {
        setValue("studentId" as any, "");
      } else {
        // For updates, set the existing studentId after filtering is complete
        if (data?.studentId) {
          console.log("Setting studentId for update:", data.studentId);
          setValue("studentId" as any, data.studentId);
        }
      }
    } else {
      // Clear dependent fields when no class selected
      setFilteredStudents([]);
      setValue("studentId" as any, "");
    }

    console.log("=== DEPENDENT FILTERING END ===");
  }, [watchedClassId, selectedClassId, relatedData, setValue, type, data]);

  // Reset form when data changes (for updates)
  useEffect(() => {
    if (data && type === "update") {
      console.log("=== FORM RESET DEBUG ===");
      console.log("Form type:", type);
      console.log("Raw data:", data);
      console.log("Data classId:", data?.classId);
      console.log("Data studentId:", data?.studentId);
      console.log("Data date:", data?.date);
      console.log("Data present:", data?.present);

      // Find the classId from the lesson data since it's not stored directly in attendance
      let classId = data?.classId;
      if (!classId && data?.lessonId && relatedData?.lessons) {
        const lesson = relatedData.lessons.find(
          (l: any) => l.id === data.lessonId,
        );
        if (lesson) {
          classId = lesson.classId;
          console.log("Found classId from lesson:", classId);
        }
      }

      // Reset form with all the data including the derived classId (but no lessonId)
      reset({
        classId: classId,
        studentId: data?.studentId,
        date: data?.date ? new Date(data.date).toISOString().split("T")[0] : "",
        present: data?.present !== undefined ? data.present : true,
      });

      // Set the selected class for filtering and trigger setValue
      if (classId) {
        console.log("Setting classId:", classId);
        setSelectedClassId(classId);
        // Explicitly set the classId value in the form
        setValue("classId" as any, classId);
      }
    }
  }, [data, type, reset, setValue, relatedData]);

  const [state, setState] = useState({
    success: false,
    error: false,
    message: "",
  });

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(
        `Attendance ${type === "create" ? "created" : "updated"} successfully!`,
      );
      reset();
      closeModal();
      router.refresh();
    }
  }, [state, type, reset, closeModal, router]);

  useEffect(() => {
    if (state.error) {
      toast.error(state.message || "Something went wrong!");
    }
  }, [state]);

  // Ensure present is set to true on initial render
  useEffect(() => {
    console.log("=== CHECKBOX INIT DEBUG ===");
    console.log("Type:", type);
    console.log("Watched present:", watchedPresent);
    console.log("Form errors:", errors);
    console.log("Form is valid:", isValid);
    console.log("All form values:", {
      date: watch("date"),
      classId: watch("classId"),
      studentId: watch("studentId"),
      present: watch("present"),
    });
    console.log("=== CHECKBOX INIT DEBUG END ===");

    // Force set present to true for create forms
    if (type === "create") {
      setValue("present", true);
    }
  }, [type, setValue, errors, isValid, watch]);

  const onSubmit = handleSubmit(async (formData) => {
    console.log("=== ATTENDANCE FORM SUBMISSION START ===");
    console.log("Form data:", formData);
    console.log("Form type:", type);
    console.log("Form errors:", errors);
    console.log("Form is valid:", isValid);

    try {
      let result;
      if (type === "create") {
        result = await createAttendance(state, formData);
      } else {
        result = await updateAttendance(state, formData);
      }

      console.log("Result action result:", result);
      setState(result);
    } catch (error) {
      console.error("Attendance form submission error:", error);
      setState({
        success: false,
        error: true,
        message: "Failed to submit form. Please try again.",
      });
    }

    console.log("=== ATTENDANCE FORM SUBMISSION END ===");
  });

  return (
    <form className="flex flex-col gap-6 max-w-6xl mx-auto" onSubmit={onSubmit}>
      {/* Hidden field for attendance ID (required for updates) */}
      {type === "update" && data?.id && (
        <input type="hidden" {...register("id")} value={data.id} />
      )}

      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        {type === "create"
          ? "Create a new attendance record"
          : "Update attendance information"}
      </h1>

      {/* Section 1: Date and Class Selection */}
      <div className="bg-white border border-gray-600 rounded-xl p-2 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Primary Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Date Field */}
          <div className="flex flex-col gap-2">
            <InputField
              label="Date"
              name="date"
              register={register}
              error={errors.date}
              inputProps={{ required: true, type: "date" }}
            />
          </div>

          {/* Class Field */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Class *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("classId", {
                required: "Class is required",
                onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
                  const value = e.target.value;
                  console.log("Class selection changed:", value);
                  const numericValue = value ? parseInt(value) : undefined;
                  setSelectedClassId(value ? parseInt(value) : undefined);
                  setValue("studentId" as any, "");
                },
              })}
            >
              <option value="">Select a class first</option>
              {relatedData?.classes?.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              )) || []}
            </select>
            {errors.classId && (
              <p className="text-xs text-red-500 font-medium">
                {errors.classId.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Dependent Fields (Student and Lesson) */}
      <div className="bg-white border border-gray-600 rounded-xl p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Attendance Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Student Dropdown - Only enabled when class is selected */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">
              Student *{!watchedClassId && " (select class first)"}
            </label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-500 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base disabled:bg-gray-100 disabled:cursor-not-allowed"
              {...register("studentId", { required: "Student is required" })}
              disabled={!watchedClassId}
            >
              <option value="">
                {watchedClassId ? "Select a student" : "Select a class first"}
              </option>
              {filteredStudents?.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} {student.surname}
                </option>
              )) || []}
            </select>
            {errors.studentId && (
              <p className="text-xs text-red-500 font-medium">
                {errors.studentId.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 3: Attendance Status */}
      <div className="bg-white border border-gray-600 rounded-xl p-2 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Attendance Status
        </h2>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-800">
            Attendance Status *
          </label>
          <div className="flex items-center gap-3 mt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register("present")}
                checked={watchedPresent}
                onChange={(e) => setValue("present", e.target.checked)}
                className="w-5 h-5 text-green-600 focus:ring-green-500 rounded"
              />
              <span className="text-sm font-medium text-gray-700">Present</span>
            </label>
          </div>
          <p className="text-xs text-gray-500">
            ✅ Checked = Present | ❌ Unchecked = Absent
          </p>
          {errors.present && (
            <p className="text-xs text-red-500 font-medium">
              {errors.present.message}
            </p>
          )}
        </div>
      </div>

      {/* Error/Success Messages */}
      {state.error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <span className="text-red-700 text-sm font-medium">
            Something went wrong! Please check all required fields.
          </span>
        </div>
      )}

      {state.success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <span className="text-green-700 text-sm font-medium">
            Attendance {type === "create" ? "created" : "updated"} successfully!
          </span>
        </div>
      )}

      {/* Sticky Submit Button */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 -mx-8 px-8">
        <div className="flex justify-end">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
            disabled={!isValid}
          >
            {type === "create" ? "Create Attendance" : "Update Attendance"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default AttendanceForm;
