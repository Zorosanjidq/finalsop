"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { teacherSchema, TeacherSchema } from "@/lib/formValidationSchemas";
import { useFormState } from "react-dom";
import { createTeacher, updateTeacher } from "@/lib/actions";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useEffect } from "react";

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

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      console.log("useEffect: Action successful!");
      toast.success(`Teacher ${type === "create" ? "created" : "updated"} successfully!`);
      setOpen(false);
      router.refresh();
    } else if (state.error && state.message) {
      console.log("useEffect: Action failed:", state.message);
      toast.error(state.message);
    }
  }, [state.success, state.error, state.message, type, setOpen, router]);

  const onSubmit = async (formData: TeacherSchema) => {
    console.log("=== FORM SUBMISSION START ===");
    console.log("Form data:", formData);
    console.log("Password specifically:", formData.password);
    console.log("Password type:", typeof formData.password);
    console.log("Password length:", formData.password?.length);
    console.log("Form errors:", errors);
    console.log("FormAction function:", formAction);
    console.log("Type:", type);
    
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
        } else if (value instanceof FileList && value.length > 0) {
          try {
            console.log("Uploading first image from FileList to Cloudinary via API...");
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
          toast.error("Please fix the form errors before submitting");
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
      
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Create a new faculty" : "Update the faculty"}
      </h1>
      
      <span className="text-xs text-gray-400 font-medium">
        Authentication Information
      </span>
      <div className="flex justify-between flex-wrap gap-4">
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
        {type === "update" && (
          <p className="text-xs text-gray-500 mt-1">
            Leave empty to keep current password
          </p>
        )}
      </div>
      
      <span className="text-xs text-gray-400 font-medium">
        Personal Information
      </span>
      <div className="flex justify-between flex-wrap gap-4">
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
        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">Professional Bio</label>
          <textarea
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full h-20 resize-none"
            placeholder="Tell us about your teaching experience, qualifications, and educational background..."
            {...register("bio")}
            defaultValue={data?.bio || ""}
          />
          {errors.bio && (
            <p className="text-xs text-red-400">{errors.bio.message}</p>
          )}
        </div>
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
          <label className="text-xs text-gray-500">Sex *</label>
          <select
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm"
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
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm"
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
        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">Upload Image</label>
          <input
            type="file"
            accept="image/*"
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            {...register("img")}
          />
          {data?.img && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Current image:</span>
              <img 
                src={data.img} 
                alt="Current teacher image" 
                className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
              />
            </div>
          )}
        </div>
        
        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">Subjects</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {relatedData?.subjects?.map((subject: { id: number; name: string }) => (
              <label key={subject.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  value={subject.id}
                  {...register("subjects")}
                  className="rounded"
                />
                {subject.name}
              </label>
            ))}
          </div>
        </div>
        
        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">Classes (Supervisor)</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {relatedData?.classes?.map((cls: { id: number; name: string }) => (
              <label key={cls.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  value={cls.id}
                  {...register("classes")}
                  className="rounded"
                />
                {cls.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      {state.error && (
        <span className="text-red-500 text-sm">
          {state.message || "Something went wrong! Please check all required fields."}
        </span>
      )}
      
      {state.success && (
        <span className="text-green-500 text-sm">Teacher {type === "create" ? "created" : "updated"} successfully!</span>
      )}
      
      <button 
        type="submit" 
        className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-md font-medium transition-colors"
      >
        {type === "create" ? "Create Teacher" : "Update Teacher"}
      </button>
    </form>
  );
};

export default TeacherForm;
