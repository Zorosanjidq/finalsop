"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { parentSchema, ParentSchema } from "@/lib/formValidationSchemas";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { createParent, updateParent } from "@/lib/actions";
import InputField from "../InputField";
import { toast } from "react-toastify";

const ParentForm = ({
  type,
  data,
  closeModal,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  closeModal: () => void;
  relatedData?: { students?: any[] };
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<ParentSchema>({
    resolver: zodResolver(parentSchema),
    defaultValues: data || {},
  });

  const [state, setState] = useState({ 
    success: false, 
    error: false, 
    message: "" 
  });

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(`Parent ${type === "create" ? "created" : "updated"} successfully!`);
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

  const onSubmit = handleSubmit(async (formData) => {
    console.log("=== PARENT FORM SUBMISSION START ===");
    console.log("Form data:", formData);
    console.log("Form type:", type);
    
    try {
      let result;
      if (type === "create") {
        result = await createParent(state, formData);
      } else {
        result = await updateParent(state, formData);
      }
      
      console.log("Parent action result:", result);
      setState(result);
    } catch (error) {
      console.error("Parent form submission error:", error);
      setState({ 
        success: false, 
        error: true, 
        message: "Failed to submit form. Please try again." 
      });
    }
    
    console.log("=== PARENT FORM SUBMISSION END ===");
  });

  return (
    <form className="flex flex-col gap-6 max-w-6xl mx-auto" onSubmit={onSubmit}>
      <h1 className="text-2xl font-bold text-gray-900 mb-5">
        {type === "create" ? "Create a new parent" : "Update parent information"}
      </h1>

      {/* Section 1: Personal Information */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <InputField
            label="Username"
            name="username"
            defaultValue={data?.username}
            register={register}
            error={errors.username}
            inputProps={{ required: true }}
          />
          <InputField
            label="First Name"
            name="name"
            defaultValue={data?.name}
            register={register}
            error={errors.name}
            inputProps={{ required: true }}
          />
          <InputField
            label="Last Name"
            name="surname"
            defaultValue={data?.surname}
            register={register}
            error={errors.surname}
            inputProps={{ required: true }}
          />
          <InputField
            label="Email"
            name="email"
            defaultValue={data?.email}
            register={register}
            error={errors.email}
            inputProps={{ type: "email" }}
          />
          <InputField
            label="Phone"
            name="phone"
            defaultValue={data?.phone}
            register={register}
            error={errors.phone}
            inputProps={{ required: true }}
          />
          <InputField
            label="Address"
            name="address"
            defaultValue={data?.address}
            register={register}
            error={errors.address}
            inputProps={{ required: true }}
          />
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Students</label>
            <select
              multiple
              className="w-full h-24 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("students")}
              defaultValue={data?.students || []}
            >
              {relatedData?.students?.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} {student.surname}
                </option>
              )) || []}
            </select>
            <p className="text-xs text-gray-500">Hold Ctrl/Cmd to select multiple students</p>
          </div>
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
            Parent {type === "create" ? "created" : "updated"} successfully!
          </span>
        </div>
      )}
      
      {/* Sticky Submit Button */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 -mx-8 px-8">
        <div className="flex justify-end">
          <button 
            type="submit" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
          >
            {type === "create" ? "Create Parent" : "Update Parent"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ParentForm;
