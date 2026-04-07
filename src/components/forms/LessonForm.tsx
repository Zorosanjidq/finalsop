"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { lessonSchema, LessonSchema } from "@/lib/formValidationSchemas";
import { createLesson, updateLesson } from "@/lib/actions";
import { useFormState } from "react-dom";
import { useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const LessonForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: any;
  relatedData?: any;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LessonSchema>({
    resolver: zodResolver(lessonSchema),
    mode: "onSubmit",
    defaultValues: {
      name: data?.name || "",
      day: data?.day || "MONDAY",
      timeSlot: data?.timeSlot || "PERIOD_1_8_00_9_00",
      subjectId: data?.subjectId || "",
      classId: data?.classId || "",
      teacherId: data?.teacherId || "",
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createLesson : updateLesson,
    {
      success: false,
      error: false,
    },
  );

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast(`Lesson has been ${type === "create" ? "created" : "updated"}!`);
      setOpen(false);
      router.refresh();
    }
  }, [state.success, type, setOpen, router]);

  const onSubmit = (formData: any) => {
    console.log("=== LESSON FORM SUBMISSION START ===");
    console.log("Form data:", formData);

    try {
      console.log("Calling formAction...");
      formAction(formData);
      console.log("formAction called successfully");
    } catch (error) {
      console.error("Error calling formAction:", error);
    }

    console.log("=== LESSON FORM SUBMISSION END ===");
  };

  const { teachers = [], classes = [], subjects = [] } = relatedData || {};

  return (
    <form
      className="flex flex-col gap-8"
      onSubmit={(e) => {
        e.preventDefault();
        console.log("Lesson Form submit event fired!");
        console.log("Form errors:", errors);
        console.log("Form is valid:", Object.keys(errors).length === 0);

        handleSubmit(
          (data) => {
            console.log("Lesson handleSubmit callback called with data:", data);
            onSubmit(data);
          },
          (errors) => {
            console.log("Lesson Form validation errors:", errors);
            toast.error("Please fix the form errors before submitting");
          },
        )(e);
      }}
    >
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Create a new Lesson" : "Update the Lesson"}
      </h1>

      <div className="flex justify-between flex-wrap gap-4">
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
        <InputField
          label="Lesson Name"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors?.name}
        />
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Day *</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("day", { required: "Day is required" })}
            defaultValue={data?.day}
          >
            <option value="MONDAY">Monday</option>
            <option value="TUESDAY">Tuesday</option>
            <option value="WEDNESDAY">Wednesday</option>
            <option value="THURSDAY">Thursday</option>
            <option value="FRIDAY">Friday</option>
          </select>
          {errors.day?.message && (
            <p className="text-xs text-red-400">
              {errors.day.message.toString()}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Time Slot *</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("timeSlot", { required: "Time slot is required" })}
            defaultValue={data?.timeSlot}
          >
            <option value="PERIOD_1_8_00_9_00">8:00 AM - 9:00 AM</option>
            <option value="PERIOD_2_9_00_10_00">9:00 AM - 10:00 AM</option>
            <option value="PERIOD_3_10_00_11_00">10:00 AM - 11:00 AM</option>
            <option value="PERIOD_4_11_00_12_00">11:00 AM - 12:00 PM</option>
            <option value="LUNCH_12_00_1_00">12:00 PM - 1:00 PM (Lunch)</option>
            <option value="PERIOD_5_1_00_2_00">1:00 PM - 2:00 PM</option>
            <option value="PERIOD_6_2_00_3_00">2:00 PM - 3:00 PM</option>
            <option value="PERIOD_7_3_00_4_00">3:00 PM - 4:00 PM</option>
          </select>
          {errors.timeSlot?.message && (
            <p className="text-xs text-red-400">
              {errors.timeSlot.message.toString()}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Subject *</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("subjectId", { required: "Subject is required" })}
            defaultValue={data?.subjectId}
          >
            <option value="">Select a subject</option>
            {subjects.map((subject: { id: number; name: string }) => (
              <option value={subject.id} key={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
          {errors.subjectId?.message && (
            <p className="text-xs text-red-400">
              {errors.subjectId.message.toString()}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Class *</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("classId", { required: "Class is required" })}
            defaultValue={data?.classId}
          >
            <option value="">Select a class</option>
            {classes.map((classItem: { id: number; name: string }) => (
              <option value={classItem.id} key={classItem.id}>
                {classItem.name}
              </option>
            ))}
          </select>
          {errors.classId?.message && (
            <p className="text-xs text-red-400">
              {errors.classId.message.toString()}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Teacher *</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("teacherId", { required: "Teacher is required" })}
            defaultValue={data?.teacherId}
          >
            <option value="">Select a teacher</option>
            {teachers.map(
              (teacher: { id: string; name: string; surname: string }) => (
                <option value={teacher.id} key={teacher.id}>
                  {teacher.name + " " + teacher.surname}
                </option>
              ),
            )}
          </select>
          {errors.teacherId?.message && (
            <p className="text-xs text-red-400">
              {errors.teacherId.message.toString()}
            </p>
          )}
        </div>
      </div>
      {state.error && (
        <span className="text-red-500 text-sm">
          Something went wrong! Please check all required fields.
        </span>
      )}

      {state.success && (
        <span className="text-green-500 text-sm">
          Lesson {type === "create" ? "created" : "updated"} successfully!
        </span>
      )}

      <button
        type="submit"
        className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-md font-medium transition-colors"
      >
        {type === "create" ? "Create Lesson" : "Update Lesson"}
      </button>
    </form>
  );
};

export default LessonForm;
