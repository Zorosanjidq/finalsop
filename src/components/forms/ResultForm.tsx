"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resultSchema, ResultSchema } from "@/lib/formValidationSchemas";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { createResult, updateResult } from "@/lib/actions";
import InputField from "../InputField";
import { toast } from "react-toastify";

const ResultForm = ({
  type,
  data,
  closeModal,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  closeModal: () => void;
  relatedData?: { students?: any[]; exams?: any[]; assignments?: any[]; classes?: any[] };
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
    watch,
  } = useForm<ResultSchema>({
    resolver: zodResolver(resultSchema),
    defaultValues: data || {},
  });

  // State for dependent dropdowns
  const [selectedClassId, setSelectedClassId] = useState<string | number | undefined>(undefined);
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);

  // Watch for changes
  const watchedClassId = watch("classId");

  // Filter students based on selected class
  useEffect(() => {
    console.log("=== RESULT FORM DEPENDENT FILTERING DEBUG ===");
    console.log("Selected class ID:", selectedClassId);
    console.log("Watched class ID:", watchedClassId);
    console.log("Watched class ID type:", typeof watchedClassId);
    console.log("Related data students:", relatedData?.students?.length);
    console.log("Related data classes:", relatedData?.classes?.length);
    
    // Use either watchedClassId or selectedClassId
    const activeClassId = watchedClassId || selectedClassId;
    
    if (activeClassId) {
      // Convert to number for comparison
      const classIdNum = typeof activeClassId === 'string' ? parseInt(activeClassId) : activeClassId;
      console.log("Active class ID as number:", classIdNum);
      console.log("Sample student classId:", relatedData?.students?.[0]?.classId);
      
      // Filter students for selected class
      const classStudents = relatedData?.students?.filter((student: any) => 
        student.classId === classIdNum
      ) || [];
      setFilteredStudents(classStudents);
      console.log("Filtered students:", classStudents.length);
      console.log("Filtered student details:", classStudents.map(s => ({ 
        id: s.id, 
        idType: typeof s.id,
        name: s.name, 
        classId: s.classId 
      })));
      
      // Debug: Check first few students in detail
      if (classStudents.length > 0) {
        console.log("First student sample:", classStudents[0]);
        console.log("Second student sample:", classStudents[1]);
      }
      console.log("Target studentName:", data?.studentName);
      console.log("Target studentSurname:", data?.studentSurname);
      console.log("Target student exists in filtered:", classStudents.some(s => s.name === data?.studentName && s.surname === data?.studentSurname));

      // Only reset student selection if this is NOT an update operation
      if (type !== "update") {
        setValue("studentId" as any, "");
        setValue("studentName" as any, "");
        setValue("studentSurname" as any, "");
      } else {
        // For updates, set the existing student after filtering is complete
        if (data?.studentName && data?.studentSurname) {
          const existingStudent = classStudents.find(s => s.name === data.studentName && s.surname === data.studentSurname);
          if (existingStudent) {
            console.log("Setting student IDs for update:", existingStudent.id);
            setValue("studentId" as any, existingStudent.id?.toString());
            setValue("studentName" as any, existingStudent.name);
            setValue("studentSurname" as any, existingStudent.surname);
          }
        }
      }
    } else {
      // Clear dependent fields when no class selected
      setFilteredStudents([]);
      setValue("studentId" as any, "");
      setValue("studentName" as any, "");
      setValue("studentSurname" as any, "");
    }
    
    console.log("=== RESULT FORM DEPENDENT FILTERING END ===");
  }, [watchedClassId, selectedClassId, relatedData, setValue, type, data]);

  // Additional effect to force reset studentId when class changes
  useEffect(() => {
    if (watchedClassId) {
      console.log("=== FORCING STUDENT RESET ===");
      console.log("Class changed to:", watchedClassId);
      setValue("studentId" as any, "");
      setValue("studentName" as any, "");
      setValue("studentSurname" as any, "");
    }
  }, [watchedClassId]);

  // Reset form when data changes (for updates)
  useEffect(() => {
    if (data && type === "update") {
      console.log("=== RESULT FORM DATA TRANSFORMATION ===");
      console.log("Original data keys:", Object.keys(data));
      console.log("Original data:", data);
      console.log("RelatedData:", relatedData);
      
      // Find IDs from relatedData using names
      const student = relatedData?.students?.find((s: any) => 
        s.name === data.studentName && s.surname === data.studentSurname
      );
      const classItem = relatedData?.classes?.find((c: any) => 
        c.name === data.className
      );
      
      console.log("=== ASSIGNMENT LOOKUP DEBUG ===");
      console.log("Looking for assignment with title:", data.title);
      console.log("Available assignments count:", relatedData?.assignments?.length);
      console.log("First 5 assignment titles:", relatedData?.assignments?.slice(0, 5).map((a: any) => ({ id: a.id, title: a.title })));
      
      const assignment = relatedData?.assignments?.find((a: any) => 
        a.title === data.title
      );
      
      console.log("Found assignment:", assignment);
      console.log("=== ASSIGNMENT LOOKUP DEBUG END ===");
      
      console.log("=== EXAM LOOKUP DEBUG ===");
      console.log("Looking for exam with title:", data.title);
      console.log("Available exams count:", relatedData?.exams?.length);
      console.log("Available exams:", relatedData?.exams?.map((e: any) => ({ id: e.id, title: e.title })));
      
      const exam = relatedData?.exams?.find((e: any) => 
        e.title === data.title
      );
      
      console.log("Found exam:", exam);
      console.log("=== EXAM LOOKUP DEBUG END ===");
      
      // Transform the data to match the form schema
      const transformedData = {
        id: data.id,
        studentId: student?.id?.toString() || "",
        examId: exam?.id?.toString() || assignment?.examId?.toString() || "", // Use exam ID if found, otherwise assignment's examId
        assignmentId: assignment?.id?.toString() || "", // Only use assignment if found
        score: data.score || 0,
        classId: classItem?.id?.toString() || "",
        teacherId: exam?.teacherId?.toString() || assignment?.lesson?.teacherId?.toString() || "", // Get teacher from exam or assignment
      };
      
      console.log("Found mappings:", { student, classItem, assignment, exam });
      console.log("Transformed data:", transformedData);
      console.log("=== RESULT FORM DATA TRANSFORMATION END ===");
      
      reset(transformedData);
    }
  }, [data, type, reset, relatedData]);

  const [state, setState] = useState({ 
    success: false, 
    error: false, 
    message: "" 
  });

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast.success(`Result ${type === "create" ? "created" : "updated"} successfully!`);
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
    console.log("=== RESULT FORM SUBMISSION START ===");
    console.log("Form data:", formData);
    console.log("Form type:", type);
    
    // Debug: Check what's actually in the form fields
    console.log("Current form values:");
    console.log("- studentId:", formData.studentId, "type:", typeof formData.studentId);
    console.log("- examId:", formData.examId, "type:", typeof formData.examId);
    console.log("- assignmentId:", formData.assignmentId, "type:", typeof formData.assignmentId);
    console.log("- classId:", formData.classId, "type:", typeof formData.classId);
    
    // Validate that either exam or assignment is selected, not both
    if ((!formData.examId || formData.examId === 0) && !formData.assignmentId) {
      toast.error("Please select either an exam or an assignment");
      return;
    }
    
    if (formData.examId && formData.examId !== 0 && formData.assignmentId) {
      toast.error("Please select either an exam OR an assignment, not both");
      return;
    }
    
    // Clean up the data - remove examId if it's 0 or empty
    const cleanData = {
      ...formData,
      examId: (!formData.examId || formData.examId === 0) ? undefined : formData.examId
    };
    
    try {
      let result;
      if (type === "create") {
        result = await createResult(state, cleanData);
      } else {
        result = await updateResult(state, cleanData);
      }
      
      console.log("Result action result:", result);
      setState(result);
    } catch (error) {
      console.error("Result form submission error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to submit result";
      setState({ 
        success: false, 
        error: true, 
        message: errorMessage
      });
    }
    
    console.log("=== RESULT FORM SUBMISSION END ===");
  });

  return (
    <form className="flex flex-col gap-6 max-w-6xl mx-auto" onSubmit={onSubmit}>
      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        {type === "create" ? "Create a new result" : "Update result information"}
      </h1>

      {/* Section 1: Result Information */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Result Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <InputField
            label="Score"
            name="score"
            defaultValue={data?.score}
            register={register}
            error={errors.score}
            inputProps={{ required: true, type: "number", min: 0, max: 100 }}
          />
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Class *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("classId", { 
                required: "Class is required",
                onChange: (e: React.ChangeEvent<HTMLSelectElement>) => {
                  const value = e.target.value;
                  console.log("Class selection changed:", value);
                  const numericValue = value ? parseInt(value) : undefined;
                  setSelectedClassId(value ? parseInt(value) : undefined);
                  setValue("studentId" as any, "");
                }
              })}
              defaultValue={data?.classId || ""}
            >
              <option value="">Select a class</option>
              {relatedData?.classes?.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              )) || []}
            </select>
          </div>
        </div>
      </div>

      {/* Section 2: Assessment Information */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Assessment Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Student *</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              value={watch("studentId") || (data?.studentId || "")}
              onChange={(e) => {
        console.log("=== STUDENT SELECTION DEBUG ===");
        console.log("Selected value:", e.target.value);
        console.log("Selected value type:", typeof e.target.value);
        console.log("Current filtered students:", filteredStudents.map(s => ({ id: s.id, name: s.name })));
        setValue("studentId" as any, e.target.value);
        console.log("=== STUDENT SELECTION DEBUG END ===");
      }}
              disabled={!watchedClassId}
            >
              <option value="">
                {watchedClassId ? "Select a student" : "Select a class first"}
              </option>
              {filteredStudents?.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} {student.surname}
                </option>
              )) || []}
            </select>
            {errors.studentId && (
              <p className="text-xs text-red-500 font-medium">{errors.studentId.message}</p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Assessment Type</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("examId")}
              defaultValue={data?.examId || ""}
            >
              <option value="">Select an exam</option>
              {relatedData?.exams?.map((exam) => (
                <option key={exam.id} value={exam.id}>
                  {exam.title}
                </option>
              )) || []}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-800">Assignment</label>
            <select
              className="w-full h-12 px-4 py-3 rounded-lg border border-gray-400 text-gray-900 bg-white focus:border-gray-900 focus:ring-1 focus:ring-gray-900 transition-all duration-200 text-base"
              {...register("assignmentId")}
              defaultValue={data?.assignmentId || ""}
            >
              <option value="">Select an assignment</option>
              {relatedData?.assignments?.map((assignment) => (
                <option key={assignment.id} value={assignment.id}>
                  {assignment.title} - {assignment.lesson?.subject?.name} ({assignment.lesson?.class?.name})
                </option>
              )) || []}
            </select>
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
            Result {type === "create" ? "created" : "updated"} successfully!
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
            {type === "create" ? "Create Result" : "Update Result"}
          </button>
        </div>
      </div>
    </form>
  );
};

export default ResultForm;
