"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { examSchema, ExamSchema } from "@/lib/formValidationSchemas";
import { createExam, updateExam } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const ExamForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: any;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExamSchema>({
    resolver: zodResolver(examSchema),
    mode: "onSubmit",
    defaultValues: {
      title: data?.title || "",
      startTime: data?.startTime ? new Date(data.startTime) : new Date(),
      endTime: data?.endTime ? new Date(data.endTime) : new Date(),
      lessonId: data?.lessonId || "",
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createExam : updateExam,
    {
      success: false,
      error: false,
    },
  );

  const onSubmit = (formData: any) => {
    console.log("=== EXAM FORM SUBMISSION START ===");
    console.log("Form data:", formData);

    try {
      console.log("Calling formAction...");
      formAction(formData);
      console.log("formAction called successfully");
    } catch (error) {
      console.error("Error calling formAction:", error);
    }

    console.log("=== EXAM FORM SUBMISSION END ===");
  };

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast(`Exam has been ${type === "create" ? "created" : "updated"}!`);
      setOpen(false);
      router.refresh();
    }
  }, [state, router, type, setOpen]);

  const { lessons } = relatedData;

  return (
    <form
      className="flex flex-col gap-8"
      onSubmit={(e) => {
        e.preventDefault();
        console.log("Exam Form submit event fired!");
        console.log("Form errors:", errors);
        console.log("Form is valid:", Object.keys(errors).length === 0);

        handleSubmit(
          (data) => {
            console.log("Exam handleSubmit callback called with data:", data);
            onSubmit(data);
          },
          (errors) => {
            console.log("Exam Form validation errors:", errors);
            toast.error("Please fix the form errors before submitting");
          },
        )(e);
      }}
    >
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Create a new exam" : "Update the exam"}
      </h1>

      <div className="flex justify-between flex-wrap gap-4">
        <InputField
          label="Exam title"
          name="title"
          defaultValue={data?.title}
          register={register}
          error={errors?.title}
        />
        <InputField
          label="Start Date"
          name="startTime"
          defaultValue={
            data?.startTime
              ? new Date(data.startTime).toISOString().slice(0, 16)
              : ""
          }
          register={register}
          error={errors?.startTime}
          type="datetime-local"
        />
        <InputField
          label="End Date"
          name="endTime"
          defaultValue={
            data?.endTime
              ? new Date(data.endTime).toISOString().slice(0, 16)
              : ""
          }
          register={register}
          error={errors?.endTime}
          type="datetime-local"
        />
        {data && (
          <InputField
            label="Id"
            name="id"
            defaultValue={data?.id}
            register={register}
            error={errors?.id}
            hidden
          />
        )}
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Lesson *</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
            {...register("lessonId", { required: "Lesson is required" })}
            defaultValue={data?.lessonId}
          >
            <option value="">Select a lesson</option>
            {(() => {
              // Deduplicate lessons by subject + class combination
              const uniqueLessons = lessons
                ? Array.from(
                    new Map(
                      lessons.map((lesson: any) => [
                        `${lesson.subject?.name || "Unknown"}-${lesson.class?.name || "Unknown"}`,
                        lesson,
                      ]),
                    ).values(),
                  )
                : [];

              return uniqueLessons.map((lesson: any) => (
                <option value={lesson.id} key={lesson.id}>
                  {lesson.subject?.name || "Unknown Subject"} -{" "}
                  {lesson.class?.name || "Unknown Class"}
                </option>
              ));
            })()}
          </select>
          {errors.lessonId?.message && (
            <p className="text-xs text-red-400">
              {errors.lessonId.message.toString()}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-md font-medium transition-colors w-full md:w-auto"
      >
        {type === "create" ? "Create Exam" : "Update Exam"}
      </button>
    </form>
  );
};

export default ExamForm;
