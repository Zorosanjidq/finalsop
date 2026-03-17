"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { subjectSchema, SubjectSchema } from "@/lib/formValidationSchemas";
import { createSubject, updateSubject } from "@/lib/actions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const SubjectForm = ({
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
  } = useForm<SubjectSchema>({
    resolver: zodResolver(subjectSchema),
    mode: "onSubmit",
    defaultValues: {
      name: data?.name || "",
    }
  });

  const [state, formAction] = useFormState(
    type === "create" ? createSubject : updateSubject,
    {
      success: false,
      error: false,
    }
  );

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast(`Subject has been ${type === "create" ? "created" : "updated"}!`);
      setOpen(false);
      router.refresh();
    }
  }, [state.success, type, setOpen, router]);

  const onSubmit = (formData: any) => {
    console.log("=== SUBJECT FORM SUBMISSION START ===");
    console.log("Form data:", formData);
    
    // Handle teachers array properly
    const cleanData = {
      ...formData,
      teachers: Array.isArray(formData.teachers) ? formData.teachers : []
    };
    
    console.log("Clean data:", cleanData);
    
    try {
      console.log("Calling formAction...");
      formAction(cleanData);
      console.log("formAction called successfully");
    } catch (error) {
      console.error("Error calling formAction:", error);
    }
    
    console.log("=== SUBJECT FORM SUBMISSION END ===");
  };

  const { teachers } = relatedData;

  return (
    <form 
      className="flex flex-col gap-8" 
      onSubmit={(e) => {
        e.preventDefault();
        console.log("Subject Form submit event fired!");
        console.log("Form errors:", errors);
        console.log("Form is valid:", Object.keys(errors).length === 0);
        
        handleSubmit((data) => {
          console.log("Subject handleSubmit callback called with data:", data);
          onSubmit(data);
        }, (errors) => {
          console.log("Subject Form validation errors:", errors);
          toast.error("Please fix the form errors before submitting");
        })(e);
      }}
    >
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Create a new subject" : "Update the subject"}
      </h1>

      <div className="flex justify-between flex-wrap gap-4">
        <InputField
          label="Subject name"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors?.name}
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
          <label className="text-xs text-gray-500">Teacher</label>
          <select
            multiple
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("teachers")}
            defaultValue={data?.teachers}
          >
            {teachers.map(
              (teacher: { id: string; name: string; surname: string }) => (
                <option value={teacher.id} key={teacher.id}>
                  {teacher.name + " " + teacher.surname}
                </option>
              )
            )}
          </select>
          {errors.teachers?.message && (
            <p className="text-xs text-red-400">
              {errors.teachers.message.toString()}
            </p>
          )}
        </div>
      </div>
      {state.error && (
        <span className="text-red-500 text-sm">Something went wrong! Please check all required fields.</span>
      )}
      
      {state.success && (
        <span className="text-green-500 text-sm">Subject {type === "create" ? "created" : "updated"} successfully!</span>
      )}
      
      <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-md font-medium transition-colors">
        {type === "create" ? "Create Subject" : "Update Subject"}
      </button>
    </form>
  );
};

export default SubjectForm;
