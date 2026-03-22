"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { teacherSchema, TeacherSchema } from "@/lib/formValidationSchemas";
import { useFormState } from "react-dom";
import { createTeacher, updateTeacher } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";

const TeacherForm = ({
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
  } = useForm<TeacherSchema>({
    resolver: zodResolver(teacherSchema),
    mode: "onSubmit",
    defaultValues: {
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
      subjects: data?.subjects || [],
      classes: data?.classes || [],
    },
  });

  const [state, formAction] = useFormState(
    type === "create" ? createTeacher : updateTeacher,
    {
      success: false,
      error: false,
      message: "",
    }
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      console.log("useEffect: Action successful!");
      toast.success(`Teacher ${type === "create" ? "created" : "updated"} successfully!`);
      setIsSubmitting(false);
      setOpen(false);
      router.refresh();
    } else if (state.error) {
      console.log("useEffect: Action failed:", state);
      // Check if there's a message in the state (even if TypeScript doesn't know about it)
      const errorMessage = (state as any).message || "Failed to create teacher. Please try again.";
      toast.error(errorMessage);
      setIsSubmitting(false);
    }
  }, [state.success, state.error, type, setOpen, router]);

  const onSubmit = async (formData: TeacherSchema) => {
    console.log("=== FORM SUBMISSION START ===");
    console.log("Form data:", formData);
    console.log("Password specifically:", formData.password);
    console.log("Password type:", typeof formData.password);
    console.log("Password length:", formData.password?.length);
    console.log("Form errors:", errors);
    console.log("FormAction function:", formAction);
    console.log("Type:", type);
    
    setIsSubmitting(true);
    
    // Clean the data before sending to server action
    const cleanData: any = {};
    
    for (const key of Object.keys(formData) as Array<keyof TeacherSchema>) {
      const value = formData[key];
      
      if (key === 'img') {
        // Handle image upload via API route
        if (value instanceof File) {
          try {
            console.log("Uploading image to Cloudinary via API...");
            const uploadFormData = new FormData();
            uploadFormData.append('file', value);
            uploadFormData.append('folder', 'teachers');
            
            const response = await fetch('/api/upload', {
              method: 'POST',
              body: uploadFormData,
            });
            
            if (!response.ok) {
              const errorData = await response.json();
              throw new Error(errorData.error || 'Upload failed');
            }
            
            const uploadResult = await response.json();
            console.log("Image uploaded successfully:", uploadResult.url);
            cleanData[key] = uploadResult.url;
          } catch (error) {
            console.error("Error uploading image:", error);
            // Fallback to placeholder if upload fails
            cleanData[key] = "/noAvatar.png";
          }
        } else if (value && typeof value === 'object' && 'length' in value && value.length > 0) {
          // Handle FileList-like object (from file input)
          try {
            console.log("Uploading first image from file input to Cloudinary via API...");
            const uploadFormData = new FormData();
            uploadFormData.append('file', value[0]);
            uploadFormData.append('folder', 'teachers');
            
            const response = await fetch('/api/upload', {
              method: 'POST',
              body: uploadFormData,
            });
            
            if (!response.ok) {
              const errorData = await response.json();
              throw new Error(errorData.error || 'Upload failed');
            }
            
            const uploadResult = await response.json();
            console.log("Image uploaded successfully:", uploadResult.url);
            cleanData[key] = uploadResult.url;
          } catch (error) {
            console.error("Error uploading image:", error);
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
      } else if (key === 'birthday') {
        // Handle birthday date - ensure it's a proper date string
        cleanData[key] = value 
          ? (typeof value === 'string' ? value : (value instanceof Date ? value.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]))
          : new Date().toISOString().split('T')[0];
      } else if (key === 'subjects') {
        // Handle subjects array
        cleanData[key] = Array.isArray(value) ? value : [];
      } else if (key === 'classes') {
        // Handle classes array
        cleanData[key] = Array.isArray(value) ? value : [];
      } else if (value && typeof value === 'object' && !(value instanceof File) && !(value instanceof Date)) {
        console.log(`Potential issue with ${key}:`, value, typeof value, value.constructor.name);
        cleanData[key] = JSON.parse(JSON.stringify(value)); // Deep clone to remove class methods
      } else {
        cleanData[key] = value;
      }
    }
    
    // Add the ID for updates
    if (type === "update" && data?.id) {
      cleanData.id = data.id;
    }
    
    console.log("Clean data for Server Action:", cleanData);
    console.log("Clean password specifically:", cleanData.password);
    console.log("Clean password type:", typeof cleanData.password);
    console.log("Clean password length:", cleanData.password?.length);
    
    try {
      console.log("Calling formAction...");
      await formAction(cleanData);
      console.log("formAction called successfully");
      
      // Don't check state immediately - let useEffect handle it
      console.log("Form action submitted, waiting for state update...");
    } catch (error) {
      console.error("Error calling formAction:", error);
      toast.error("Something went wrong");
      setIsSubmitting(false);
    }
    
    console.log("=== FORM SUBMISSION END ===");
  };

  return (
    <form 
      className="flex flex-col gap-8" 
      onSubmit={(e) => {
        e.preventDefault();
        console.log("Form submit event fired!");
        console.log("Form errors:", errors);
        console.log("Form is valid:", Object.keys(errors).length === 0);
        
        handleSubmit((data) => {
          console.log("handleSubmit callback called with data:", data);
          onSubmit(data);
        }, (errors) => {
          console.log("Form validation errors:", errors);
          toast.error("Please fix form errors before submitting");
        })(e);
      }}
    >
      {/* Hidden ID field for updates */}
      {type === "update" && data?.id && (
        <input
          type="hidden"
          {...register("id")}
          value={data.id}
        />
      )}
      
      <h1 className="text-xl font-semibold mb-6">
        {type === "create" ? "Create a new faculty" : "Update faculty"}
      </h1>
      
      {/* Authentication Section */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <h2 className="text-lg font-semibold mb-4">Authentication Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InputField
            label="Username"
            name="username"
            defaultValue={data?.username}
            register={register}
            error={errors?.username}
          />
          <InputField
            label="Email"
            name="email"
            defaultValue={data?.email}
            register={register}
            error={errors?.email}
          />
          <InputField
            label="Password"
            name="password"
            type="password"
            defaultValue={data?.password || ""}
            register={register}
            error={errors.password}
          />
          <div className="text-xs text-gray-500">
            {type === "update" ? "Leave empty to keep current password" : ""}
          </div>
        </div>
      </div>
      
      {/* Personal Information Section */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InputField
            label="First Name"
            name="name"
            defaultValue={data?.name}
            register={register}
            error={errors.name}
          />
          <InputField
            label="Last Name"
            name="surname"
            defaultValue={data?.surname}
            register={register}
            error={errors.surname}
          />
          <InputField
            label="Phone"
            name="phone"
            defaultValue={data?.phone}
            register={register}
            error={errors.phone}
          />
          <InputField
            label="Address"
            name="address"
            defaultValue={data?.address}
            register={register}
            error={errors.address}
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
          />
          <div className="flex flex-col gap-2">
            <label className="text-xs text-gray-500">Professional Bio</label>
            <textarea
              className="w-full h-12 px-4 py-3 rounded-md border border-gray-300 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none min-h-[120px]"
              placeholder="Tell us about your teaching experience, qualifications, and educational background..."
              {...register("bio")}
              defaultValue={data?.bio || ""}
            />
            {errors.bio && (
              <p className="text-xs text-red-400">{errors.bio.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs text-gray-500">Upload Image</label>
            <input
              type="file"
              accept="image/*"
              className="w-full h-12 px-4 py-3 rounded-md border border-gray-300 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors file:mr-4 file:py-3 file:px-4 file:rounded-md file:border-0 file:text-base file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              {...register("img")}
            />
            {data?.img && (
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-gray-500">Current image:</span>
                <img 
                  src={data.img} 
                  alt="Current teacher image" 
                  className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                />
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Additional Information Section */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <h2 className="text-lg font-semibold mb-4">Additional Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-xs text-gray-500">Sex *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-md border border-gray-300 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              {...register("sex", { required: "Sex is required" })}
              defaultValue={data?.sex || "MALE"}
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
            {errors.sex && (
              <p className="text-xs text-red-400">{errors.sex.message}</p>
            )}
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-xs text-gray-500">Employment Status *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-md border border-gray-300 text-base focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              {...register("status", { required: "Status is required" })}
              defaultValue={data?.status || "ACTIVE"}
            >
              <option value="ACTIVE">Active</option>
              <option value="RESIGNED">Resigned</option>
              <option value="ON_LEAVE">On Leave</option>
            </select>
            {errors.status && (
              <p className="text-xs text-red-400">{errors.status.message}</p>
            )}
          </div>
        </div>
      </div>
      
      {/* Assignments Section */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <h2 className="text-lg font-semibold mb-4">Assignments</h2>
        
        {/* Subjects */}
        <div className="mb-6">
          <label className="text-xs text-gray-500 mb-2 block">Subjects</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 space-y-2">
            {relatedData?.subjects?.map((subject: { id: number; name: string }) => (
              <label key={subject.id} className="flex items-center gap-2 text-sm p-2 rounded hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  value={subject.id}
                  {...register("subjects")}
                  className="rounded w-4 h-4"
                />
                {subject.name}
              </label>
            ))}
          </div>
        </div>
        
        {/* Classes */}
        <div>
          <label className="text-xs text-gray-500 mb-2 block">Classes (Supervisor)</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 space-y-2">
            {relatedData?.classes?.map((cls: { id: number; name: string }) => (
              <label key={cls.id} className="flex items-center gap-2 text-sm p-2 rounded hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  value={cls.id}
                  {...register("classes")}
                  className="rounded w-4 h-4"
                />
                {cls.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Error/Success Messages */}
      {state.error && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <span className="text-red-500 text-sm">
            {state.message || "Something went wrong! Please check all required fields."}
          </span>
        </div>
      )}
      
      {state.success && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <span className="text-green-500 text-sm">Teacher {type === "create" ? "created" : "updated"} successfully!</span>
        </div>
      )}
      
      {/* Submit Button - Sticky */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 pt-4 mt-6">
        <div className="max-w-3xl mx-auto">
          <button 
            type="submit" 
            disabled={isSubmitting || state.success}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 disabled:cursor-not-allowed text-white p-4 py-3 rounded-md font-medium transition-colors w-full md:w-auto h-12 text-base"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8 8 0 018 8z"></path>
                </svg>
                {type === "create" ? "Creating..." : "Updating..."}
              </span>
            ) : (
              <span>{type === "create" ? "Create Teacher" : "Update Teacher"}</span>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};

export default TeacherForm;
