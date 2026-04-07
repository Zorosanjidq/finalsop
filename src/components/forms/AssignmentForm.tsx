"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import InputField from "../InputField";

const assignmentSchema = z.object({
  id: z.coerce.number().optional(),
  title: z.string().min(1, { message: "Title is required!" }),
  startDate: z.string().min(1, { message: "Start date is required!" }),
  dueDate: z.string().min(1, { message: "Due date is required!" }),
  lessonId: z.coerce.number().min(1, { message: "Lesson is required!" }),
});

type AssignmentSchema = z.infer<typeof assignmentSchema>;

const AssignmentForm = ({
  type,
  data,
  closeModal,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  closeModal?: () => void;
  setOpen?: (open: boolean) => void;
  relatedData?: any;
}) => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  console.log("=== ASSIGNMENT FORM RUNTIME DEBUG ===");
  console.log("FORM DATA:", data);
  console.log("LESSONS:", relatedData?.lessons);
  console.log("LESSON ID TYPE:", typeof data?.lessonId);
  console.log("LESSON ID VALUE:", data?.lessonId);
  console.log("RELATED DATA TYPE:", typeof relatedData);
  console.log("=== ASSIGNMENT FORM RUNTIME DEBUG END ===");

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<AssignmentSchema>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      title: data?.title || "",
      startDate: data?.startDate
        ? new Date(data.startDate).toISOString().split("T")[0]
        : "",
      dueDate: data?.dueDate
        ? new Date(data.dueDate).toISOString().split("T")[0]
        : "",
      lessonId: data?.lessonId || "",
    },
  });

  // Reset form when data changes (for updates)
  useEffect(() => {
    console.log("=== ASSIGNMENT FORM USEEFFECT RESET ===");
    console.log("Data changed:", data);
    console.log("Type:", type);
    console.log("RelatedData lessons available:", relatedData?.lessons?.length);
    console.log("Reset called with:", {
      id: data?.id,
      title: data?.title || "",
      startDate: data?.startDate
        ? new Date(data.startDate).toISOString().split("T")[0]
        : "",
      dueDate: data?.dueDate
        ? new Date(data.dueDate).toISOString().split("T")[0]
        : "",
      lessonId: data?.lessonId || data?.lesson?.id || "",
    });
    console.log("=== ASSIGNMENT FORM USEEFFECT RESET END ===");

    if (data && type === "update") {
      reset({
        id: data.id,
        title: data.title || "",
        startDate: data?.startDate
          ? new Date(data.startDate).toISOString().split("T")[0]
          : "",
        dueDate: data?.dueDate
          ? new Date(data.dueDate).toISOString().split("T")[0]
          : "",
        lessonId: data?.lessonId || data?.lesson?.id || "",
      });
    }
  }, [data, type, reset]);

  const onSubmit = handleSubmit(async (formData) => {
    setIsSubmitting(true);
    console.log("=== ASSIGNMENT FORM SUBMISSION START ===");
    console.log("Form data:", formData);
    console.log("Form type:", type);

    try {
      let result;

      if (type === "create") {
        result = await fetch("/api/assignments", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        });
      } else {
        result = await fetch(`/api/assignments/${data?.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        });
      }

      const response = await result.json();

      if (response.success) {
        toast.success(
          type === "create"
            ? "Assignment created successfully!"
            : "Assignment updated successfully!",
        );
        router.refresh();
        if (closeModal) closeModal();
        if (setOpen) setOpen(false);
      } else {
        toast.error(response.message || "Failed to save assignment");
      }
    } catch (error) {
      console.error("Assignment form error:", error);
      toast.error("Failed to save assignment. Please try again.");
    } finally {
      setIsSubmitting(false);
      console.log("=== ASSIGNMENT FORM SUBMISSION END ===");
    }
  });

  return (
    <form className="flex flex-col gap-6 max-w-6xl mx-auto" onSubmit={onSubmit}>
      {/* Hidden field for assignment ID (required for updates) */}
      {type === "update" && data?.id && (
        <input type="hidden" {...register("id")} value={data.id} />
      )}

      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        {type === "create"
          ? "Create a new assignment"
          : "Update assignment information"}
      </h1>

      {/* Section 1: Basic Information */}
      <div className="bg-white border border-gray-600 rounded-xl p-2 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Basic Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Title Field */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Title</label>
            <input
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-500 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              placeholder="Enter assignment title"
              {...register("title", { required: "Title is required" })}
            />
            {errors.title && (
              <p className="text-xs text-red-500 font-medium">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Lesson Dropdown */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">
              Lesson *
            </label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-500 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("lessonId", { required: "Lesson is required" })}
            >
              <option value="">Select a lesson</option>
              {(() => {
                // Deduplicate lessons by subject + class combination
                const uniqueLessons = relatedData?.lessons
                  ? Array.from(
                      new Map(
                        relatedData.lessons.map((lesson: any) => [
                          `${lesson.subject?.name || "Unknown"}-${lesson.class?.name || "Unknown"}`,
                          lesson,
                        ]),
                      ).values(),
                    )
                  : [];

                return uniqueLessons.map((lesson: any) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.subject?.name || "Unknown Subject"} -{" "}
                    {lesson.class?.name || `Class ${lesson.classId}`}
                  </option>
                ));
              })()}
            </select>
            {errors.lessonId && (
              <p className="text-xs text-red-500 font-medium">
                {errors.lessonId.message}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Dates */}
      <div className="bg-white border border-gray-600 rounded-xl p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Schedule</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Start Date Field */}
          <div className="flex flex-col gap-2">
            <InputField
              label="Start Date"
              name="startDate"
              type="date"
              register={register}
              error={errors.startDate}
            />
          </div>

          {/* Due Date Field */}
          <div className="flex flex-col gap-2">
            <InputField
              label="Due Date"
              name="dueDate"
              type="date"
              register={register}
              error={errors.dueDate}
            />
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end gap-4">
        <button
          type="button"
          onClick={() => {
            if (closeModal) closeModal();
            if (setOpen) setOpen(false);
          }}
          className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? type === "create"
              ? "Creating..."
              : "Updating..."
            : type === "create"
              ? "Create Assignment"
              : "Update Assignment"}
        </button>
      </div>
    </form>
  );
};

export default AssignmentForm;
