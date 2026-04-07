"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { studentSchema, StudentSchema } from "@/lib/formValidationSchemas";
import { createStudent, updateStudent } from "@/lib/actions";
import { useEffect, Dispatch, SetStateAction } from "react";
import { useFormState } from "react-dom";
import InputField from "@/components/InputField";

const StudentForm = ({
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
  console.log("=== STUDENT FORM INIT ===");
  console.log("Form type:", type);
  console.log("Form data:", data);
  console.log("Form data ID:", data?.id);
  console.log("Form data username:", data?.username);
  console.log("=== STUDENT FORM INIT END ===");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentSchema>({
    resolver: zodResolver(studentSchema),
    mode: "onSubmit",
    defaultValues: {
      id: data?.id || "",
      username: data?.username || "",
      email: data?.email || "",
      password: data?.password || "",
      name: data?.name || "",
      surname: data?.surname || "",
      phone: data?.phone || "",
      address: data?.address || "",
      bloodType: data?.bloodType || "",
      birthday: data?.birthday || new Date(),
      sex: data?.sex || "MALE",
      status: data?.status || "ACTIVE",
      img: data?.img || "",
      gradeId: data?.gradeId || "",
      classId: data?.classId || "",
      parentId: data?.parentId || "", // Keep for compatibility but optional
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createStudent : updateStudent,
    {
      success: false,
      error: false,
    }
  );

  const router = useRouter();

  useEffect(() => {
    console.log("useEffect triggered - state:", state);
    if (state.success) {
      console.log("useEffect: Action successful!");
      toast.success(`Student ${type === "create" ? "created" : "updated"} successfully!`);
      setOpen(false);
      router.refresh();
    } else if (state.error) {
      console.log("useEffect: Action failed with error:", state);
      // Check if there's a message in the state (even if TypeScript doesn't know about it)
      const errorMessage = (state as any).message || "Failed to create student. Please try again.";
      console.log("Error message being displayed:", errorMessage);
      toast.error(errorMessage);
    }
  }, [state, type, setOpen, router]);

  const onSubmit = async (formData: any) => {
    console.log("=== STUDENT FORM SUBMISSION START ===");
    console.log("Form data:", formData);
    console.log("Form data type:", typeof formData);
    console.log("Form data keys:", Object.keys(formData));
    console.log("Form data ID:", formData.id);
    console.log("Form data username:", formData.username);

    // Convert Date objects to strings for Server Actions and handle File objects
    const cleanData: any = {};

    for (const key of Object.keys(formData)) {
      const value = formData[key];

      if (key === 'img') {
        // Handle image upload via API route
        if (value instanceof File) {
          try {
            console.log("Uploading student image to Cloudinary via API...");
            const uploadFormData = new FormData();
            uploadFormData.append('file', value);
            uploadFormData.append('folder', 'students');
            
            const response = await fetch('/api/upload', {
              method: 'POST',
              body: uploadFormData,
            });
            
            if (!response.ok) {
              const errorData = await response.json();
              throw new Error(errorData.error || 'Upload failed');
            }
            
            const uploadResult = await response.json();
            console.log("Student image uploaded successfully:", uploadResult.url);
            cleanData[key] = uploadResult.url;
          } catch (error) {
            console.error("Error uploading student image:", error);
            // Fallback to placeholder if upload fails
            cleanData[key] = "/noAvatar.png";
          }
        } else if (value instanceof FileList && value.length > 0) {
          try {
            console.log("Uploading first student image from FileList to Cloudinary via API...");
            const uploadFormData = new FormData();
            uploadFormData.append('file', value[0]);
            uploadFormData.append('folder', 'students');
            
            const response = await fetch('/api/upload', {
              method: 'POST',
              body: uploadFormData,
            });
            
            if (!response.ok) {
              const errorData = await response.json();
              throw new Error(errorData.error || 'Upload failed');
            }
            
            const uploadResult = await response.json();
            console.log("Student image uploaded successfully:", uploadResult.url);
            cleanData[key] = uploadResult.url;
          } catch (error) {
            console.error("Error uploading student image:", error);
            // Fallback to placeholder if upload fails
            cleanData[key] = "/noAvatar.png";
          }
        } else if (typeof value === 'string' && value.trim() !== '') {
          // Keep existing URL string
          cleanData[key] = value;
        } else {
          // Use placeholder for empty or invalid values
          cleanData[key] = "/noAvatar.png";
        }
      } else if (key === "birthday") {
        cleanData[key] = value
          ? typeof value === "string"
            ? value
            : value.toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0];
      } else if (value && typeof value === "object" && !(value instanceof File)) {
        console.log(`Potential issue with ${key}:`, value, typeof value, value.constructor.name);
        cleanData[key] = JSON.parse(JSON.stringify(value));
      } else {
        cleanData[key] = value;
      }
    }

    console.log("Clean data for Server Action:", cleanData);
    console.log("Clean data type:", typeof cleanData);
    console.log("Clean data keys:", Object.keys(cleanData));
    
    // Validate required fields before sending
    const requiredFields = ['username', 'name', 'surname', 'address', 'bloodType', 'sex', 'gradeId', 'classId'];
    const missingFields = requiredFields.filter(field => !cleanData[field]);
    
    if (missingFields.length > 0) {
      console.error("Missing required fields:", missingFields);
      toast.error(`Missing required fields: ${missingFields.join(', ')}`);
      return;
    }

    try {
      console.log("Calling formAction...");
      formAction(cleanData);
      console.log("formAction called successfully");
      
      // Don't check state immediately - let useEffect handle it
      console.log("Form action submitted, waiting for state update...");
    } catch (error) {
      console.error("Error calling formAction:", error);
      toast.error("Something went wrong");
    }

    console.log("=== STUDENT FORM SUBMISSION END ===");
  };

  const { grades, classes } = relatedData;

  return (
    <form 
      className="flex flex-col gap-4 max-w-6xl mx-auto" 
      onSubmit={handleSubmit((data) => {
        console.log("Student handleSubmit callback called with data:", data);
        onSubmit(data);
      })}
    >
      {/* Hidden ID field for updates */}
      {type === "update" && data?.id && (
        <input
          type="hidden"
          {...register("id")}
          defaultValue={data.id}
        />
      )}
      
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {type === "create" ? "Create a new student" : "Update the student"}
      </h1>
      
      {/* Section 1: Authentication */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Authentication Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputField
            label="Username"
            name="username"
            defaultValue={data?.username}
            register={register}
            error={errors?.username}
            inputProps={{ required: true }}
          />
          <InputField
            label="Email"
            name="email"
            type="email"
            defaultValue={data?.email}
            register={register}
            error={errors?.email}
          />
          <InputField
            label="Password"
            name="password"
            type="password"
            defaultValue={data?.password}
            register={register}
            error={errors.password}
            inputProps={{ required: type === "create" }}
          />
        </div>
        {type === "update" && (
          <p className="text-sm text-gray-600 italic mt-2">Leave password empty to keep current password</p>
        )}
      </div>
        
      {/* Section 2: Personal Information */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
          <InputField
            label="Blood Type"
            name="bloodType"
            defaultValue={data?.bloodType}
            register={register}
            error={errors.bloodType}
          />
          <InputField
            label="Birthday"
            name="birthday"
            defaultValue={data?.birthday ? data.birthday.toISOString().split("T")[0] : new Date().toISOString().split("T")[0]}
            register={register}
            error={errors.birthday}
            type="date"
            inputProps={{ required: true }}
          />
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Sex *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("sex", { required: "Sex is required" })}
              defaultValue={data?.sex || "MALE"}
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
            {errors.sex && (
              <p className="text-xs text-red-500 font-medium">{errors.sex.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Academic Status *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("status", { required: "Status is required" })}
              defaultValue={data?.status || "ACTIVE"}
            >
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="RECEIVED_TC">Received TC</option>
            </select>
            {errors.status && (
              <p className="text-xs text-red-500 font-medium">{errors.status.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Profile Image</label>
            <input
              type="file"
              accept="image/*"
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              {...register("img")}
            />
          </div>
        </div>
      </div>

      {/* Section 3: Academic Information */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Academic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Grade Level *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("gradeId")}
              defaultValue={data?.gradeId}
            >
              <option value="">Select a grade level</option>
              {relatedData?.grades?.map((grade: { id: number; level: number }) => (
                <option value={grade.id} key={grade.id}>
                  Grade {grade.level}
                </option>
              )) || []}
            </select>
            {errors.gradeId?.message && (
              <p className="text-xs text-red-500 font-medium">
                {errors.gradeId.message.toString()}
              </p>
            )}
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Class *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("classId")}
              defaultValue={data?.classId}
            >
              <option value="">Select a class</option>
              {relatedData?.classes?.map((cls: { id: number; name: string; capacity?: number; _count: { students: number } }) => (
                <option value={cls.id} key={cls.id}>
                  {cls.name} ({cls._count.students}/{cls.capacity || 'N/A'})
                </option>
              )) || []}
            </select>
            {errors.classId?.message && (
              <p className="text-xs text-red-500 font-medium">
                {errors.classId.message.toString()}
              </p>
            )}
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
          <span className="text-green-700 text-sm font-medium">Student {type === "create" ? "created" : "updated"} successfully!</span>
        </div>
      )}
      
      {/* Sticky Submit Button */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4 -mx-8 px-8">
        <div className="flex justify-end">
          <button 
            type="submit" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
          >
            {type === "create" ? "Create Student" : "Update Student"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default StudentForm;
