"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import {
  classSchema,
  ClassSchema,
  subjectSchema,
  SubjectSchema,
} from "@/lib/formValidationSchemas";
import {
  createClass,
  createSubject,
  updateClass,
  updateSubject,
} from "@/lib/actions";
import { useFormState } from "react-dom";
import { useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const ClassForm = ({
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
  } = useForm<ClassSchema>({
    resolver: zodResolver(classSchema),
    mode: "onSubmit",
    defaultValues: {
      name: data?.name || "",
      capacity: data?.capacity || "",
      gradeId: data?.gradeId || "",
      supervisorId: data?.supervisorId || "",
    }
  });

  const [state, formAction] = useFormState(
    type === "create" ? createClass : updateClass,
    {
      success: false,
      error: false,
    }
  );

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast(`Class has been ${type === "create" ? "created" : "updated"}!`);
      setOpen(false);
      router.refresh();
    }
  }, [state.success, type, setOpen, router]);

  const onSubmit = (formData: any) => {
    console.log("=== CLASS FORM SUBMISSION START ===");
    console.log("Form data:", formData);
    
    try {
      console.log("Calling formAction...");
      formAction(formData);
      console.log("formAction called successfully");
    } catch (error) {
      console.error("Error calling formAction:", error);
    }
    
    console.log("=== CLASS FORM SUBMISSION END ===");
  };

  const { teachers, grades } = relatedData;

  return (
    <form 
      className="flex flex-col gap-8" 
      onSubmit={(e) => {
        e.preventDefault();
        console.log("Class Form submit event fired!");
        console.log("Form errors:", errors);
        console.log("Form is valid:", Object.keys(errors).length === 0);
        
        handleSubmit((data) => {
          console.log("Class handleSubmit callback called with data:", data);
          onSubmit(data);
        }, (errors) => {
          console.log("Class Form validation errors:", errors);
          toast.error("Please fix the form errors before submitting");
        })(e);
      }}
    >
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Create a new class" : "Update the class"}
      </h1>

      <div className="flex justify-between flex-wrap gap-4">
        <InputField
          label="Class name"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors?.name}
        />
        <InputField
          label="Capacity"
          name="capacity"
          defaultValue={data?.capacity}
          register={register}
          error={errors?.capacity}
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
          <label className="text-xs text-gray-500">Supervisor</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("supervisorId")}
            defaultValue={data?.teachers}
          >
            {teachers.map(
              (teacher: { id: string; name: string; surname: string }) => (
                <option
                  value={teacher.id}
                  key={teacher.id}
                  selected={data && teacher.id === data.supervisorId}
                >
                  {teacher.name + " " + teacher.surname}
                </option>
              )
            )}
          </select>
          {errors.supervisorId?.message && (
            <p className="text-xs text-red-400">
              {errors.supervisorId.message.toString()}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Grade</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("gradeId")}
            defaultValue={data?.gradeId}
          >
            {grades.map((grade: { id: number; level: number }) => (
              <option
                value={grade.id}
                key={grade.id}
                selected={data && grade.id === data.gradeId}
              >
                {grade.level}
              </option>
            ))}
          </select>
          {errors.gradeId?.message && (
            <p className="text-xs text-red-400">
              {errors.gradeId.message.toString()}
            </p>
          )}
        </div>
      </div>
      {state.error && (
        <span className="text-red-500 text-sm">Something went wrong! Please check all required fields.</span>
      )}
      
      {state.success && (
        <span className="text-green-500 text-sm">Class {type === "create" ? "created" : "updated"} successfully!</span>
      )}
      
      <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-md font-medium transition-colors">
        {type === "create" ? "Create Class" : "Update Class"}
      </button>
    </form>
  );
};

export default ClassForm;
