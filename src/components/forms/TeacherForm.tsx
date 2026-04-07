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
import Image from "next/image";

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
  console.log("=== TEACHER FORM DEBUG ===");
  console.log("Form type:", type);
  console.log("Teacher data:", data);
  console.log("Related data:", relatedData);
  console.log("Subjects in relatedData:", relatedData?.subjects);
  console.log("Classes in relatedData:", relatedData?.classes);
  console.log("Teacher subjects from data:", data?.subjects);
  console.log("Teacher classes from data:", data?.classes);
  
  // Debug the actual structure
  if (data?.subjects && data.subjects.length > 0) {
    console.log("First subject structure:", data.subjects[0]);
    console.log("Subject IDs:", data.subjects.map((s: any) => s.id));
  }
  if (data?.classes && data.classes.length > 0) {
    console.log("First class structure:", data.classes[0]);
    console.log("Class IDs:", data.classes.map((c: any) => c.id));
  }
  
  console.log("=== TEACHER FORM DEBUG END ===");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<TeacherSchema>({
    resolver: zodResolver(teacherSchema),
    mode: "onSubmit",
    defaultValues: {
      username: data?.username || "",
      email: data?.email || "",
      password: type === "create" ? "" : undefined,
      name: data?.name || "",
      surname: data?.surname || "",
      phone: data?.phone || "",
      address: data?.address || "",
      bloodType: data?.bloodType || "",
      birthday: data?.birthday ? new Date(data.birthday) : new Date(),
      sex: data?.sex || "MALE",
      status: data?.status || "ACTIVE",
      img: data?.img || "",
      subjects: type === "update" && data?.subjects ? data.subjects.map((s: any) => s.id.toString()) : [],
      classes: type === "update" && data?.classes ? data.classes.map((c: any) => c.id.toString()) : [],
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

  // Manual state for checkboxes - properly initialize with existing data
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(() => {
    if (type === "update" && data?.subjects) {
      return data.subjects.map((s: any) => s.id.toString());
    }
    return [];
  });
  const [selectedClasses, setSelectedClasses] = useState<string[]>(() => {
    if (type === "update" && data?.classes) {
      return data.classes.map((c: any) => c.id.toString());
    }
    return [];
  });

  const router = useRouter();

  // Set birthday value when data is available (for updates)
  useEffect(() => {
    if (data?.birthday && type === "update") {
      const birthdayString = new Date(data.birthday).toISOString().split('T')[0];
      // For date inputs, we need to set it as a string, but the schema will coerce it back to Date
      setValue("birthday" as any, birthdayString);
    }
  }, [data, type, setValue]);

  // Update form values when checkbox state changes
  useEffect(() => {
    setValue("subjects", selectedSubjects);
    setValue("classes", selectedClasses);
  }, [selectedSubjects, selectedClasses, setValue]);

  const handleSubjectChange = (subjectId: string, checked: boolean) => {
    if (checked) {
      setSelectedSubjects(prev => [...prev, subjectId]);
    } else {
      setSelectedSubjects(prev => prev.filter(id => id !== subjectId));
    }
  };

  const handleClassChange = (classId: string, checked: boolean) => {
    if (checked) {
      setSelectedClasses(prev => [...prev, classId]);
    } else {
      setSelectedClasses(prev => prev.filter(id => id !== classId));
    }
  };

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
  }, [state, type, setOpen, router]);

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
      } else if (key === 'password') {
        // Handle password - only include if not empty for updates
        if (type === "update" && (!value || value === "")) {
          // Don't include password in update data if empty
          delete cleanData.password;
        } else {
          cleanData[key] = value;
        }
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
      className="flex flex-col gap-6 max-w-6xl mx-auto" 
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
          console.log("Detailed error fields:", Object.keys(errors));
          Object.keys(errors).forEach(field => {
            console.log(`Error in ${field}:`, (errors as any)[field]?.message);
          });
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
      
      <h1 className="text-2xl font-bold text-gray-900 mb-4">
        {type === "create" ? "Create a new faculty" : "Update faculty"}
      </h1>
      
      {/* Authentication Section */}
      <div className="space-y-6">
        <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-3">Authentication Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
            inputProps={{ required: true }}
          />
          <InputField
            label="Password"
            name="password"
            type="password"
            defaultValue={type === "create" ? "" : ""}
            register={register}
            error={errors.password}
            inputProps={{ required: type === "create" }}
          />
        </div>
        {type === "update" && (
          <p className="text-sm text-gray-600 italic">Leave password empty to keep current password</p>
        )}
      </div>
      
      {/* Personal Information Section */}
      <div className="space-y-6">
        <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-3">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
            register={register}
            error={errors.birthday}
            type="date"
            inputProps={{ required: true }}
          />
        </div>
        
        {/* Bio and Image - Full width */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Professional Bio</label>
            <textarea
              className="w-full h-32 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white placeholder:text-gray-500 focus:border-gray-800 focus:ring-1 focus:ring-gray-800 transition-all duration-200 text-base resize-none"
              placeholder="Tell us about your teaching experience, qualifications, and educational background..."
              {...register("bio")}
              defaultValue={data?.bio || ""}
            />
            {errors.bio && (
              <p className="text-xs text-red-500 font-medium">{errors.bio.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Profile Image</label>
            <input
              type="file"
              accept="image/*"
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-800 focus:ring-1 focus:ring-gray-800 transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              {...register("img")}
            />
            {data?.img && (
              <div className="flex items-center gap-3 mt-2">
                <span className="text-sm text-gray-600">Current image:</span>
                <Image 
                  src={data.img} 
                  alt="Current teacher image" 
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-full object-cover border-2 border-gray-300"
                />
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Additional Information Section */}
      <div className="space-y-6">
        <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-3">Additional Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Sex *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-800 focus:ring-1 focus:ring-gray-800 transition-all duration-200 text-base"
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
            <label className="text-sm font-medium text-gray-800">Employment Status *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-800 focus:ring-1 focus:ring-gray-800 transition-all duration-200 text-base"
              {...register("status", { required: "Status is required" })}
              defaultValue={data?.status || "ACTIVE"}
            >
              <option value="ACTIVE">Active</option>
              <option value="RESIGNED">Resigned</option>
              <option value="ON_LEAVE">On Leave</option>
            </select>
            {errors.status && (
              <p className="text-xs text-red-500 font-medium">{errors.status.message}</p>
            )}
          </div>
        </div>
      </div>
      
      {/* Assignments Section */}
      <div className="space-y-6">
        <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-3">Assignments</h2>
        
        {/* Subjects */}
        <div>
          <label className="text-sm font-medium text-gray-800 mb-3 block">Subjects</label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {relatedData?.subjects?.map((subject: { id: number; name: string }) => (
              <label key={subject.id} className="flex items-center gap-3 text-sm p-3 rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  value={subject.id}
                  checked={selectedSubjects.includes(subject.id.toString())}
                  onChange={(e) => handleSubjectChange(subject.id.toString(), e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-400 rounded focus:ring-1 focus:ring-gray-800"
                />
                {subject.name}
              </label>
            ))}
          </div>
        </div>
        
        {/* Classes */}
        <div>
          <label className="text-sm font-medium text-gray-800 mb-3 block">Classes (Supervisor)</label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {relatedData?.classes?.map((cls: { id: number; name: string }) => (
              <label key={cls.id} className="flex items-center gap-3 text-sm p-3 rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer transition-colors">
                <input
                  type="checkbox"
                  value={cls.id}
                  checked={selectedClasses.includes(cls.id.toString())}
                  onChange={(e) => handleClassChange(cls.id.toString(), e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-400 rounded focus:ring-1 focus:ring-gray-800"
                />
                {cls.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Error/Success Messages */}
      {state.error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <span className="text-red-700 text-sm font-medium">
            {state.message || "Something went wrong! Please check all required fields."}
          </span>
        </div>
      )}
      
      {state.success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <span className="text-green-700 text-sm font-medium">Teacher {type === "create" ? "created" : "updated"} successfully!</span>
        </div>
      )}
      
      {/* Submit Button */}
      <div className="flex justify-end pt-6 border-t border-gray-200">
        <button 
          type="submit" 
          disabled={isSubmitting || state.success}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 h-12 text-base shadow-md hover:shadow-lg"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8 8 8 0 018 8z"></path>
              </svg>
              {type === "create" ? "Creating..." : "Updating..."}
            </span>
          ) : (
            <span>{type === "create" ? "Create Teacher" : "Update Teacher"}</span>
          )}
        </button>
      </div>
    </form>
  );
};

export default TeacherForm;
