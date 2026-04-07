"use client";

import {
  deleteClass,
  deleteExam,
  deleteLesson,
  deleteParent,
  deleteStudent,
  deleteSubject,
  deleteTeacher,
  deleteEvent,
  deleteAnnouncement,
  deleteResult,
  deleteAttendance,
  deleteAssignment,
} from "@/lib/actions";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { toast } from "react-toastify";
import { FormContainerProps } from "./FormContainer";
import { Trash2 } from "lucide-react";

const deleteActionMap = {
  subject: deleteSubject,
  class: deleteClass,
  lesson: deleteLesson,
  teacher: deleteTeacher,
  student: deleteStudent,
  exam: deleteExam,
  parent: deleteParent,
  // TODO: OTHER DELETE ACTIONS
  assignment: deleteAssignment,
  result: deleteResult,
  attendance: deleteAttendance,
  event: deleteEvent,
  announcement: deleteAnnouncement,
};

// USE LAZY LOADING

// import TeacherForm from "./forms/TeacherForm";
// import StudentForm from "./forms/StudentForm";

const TeacherForm = dynamic(() => import("./forms/TeacherForm"), {
  loading: () => <h1>Loading Teacher Form...</h1>,
});
const StudentForm = dynamic(() => import("./forms/StudentForm").catch(err => {
  console.error("Failed to load StudentForm:", err);
  function ErrorLoadingStudentForm() {
    return <div className="text-red-500">Error loading Student Form</div>;
  }
  return ErrorLoadingStudentForm;
}), {
  loading: () => <h1>Loading Student Form...</h1>,
});
const SubjectForm = dynamic(() => import("./forms/SubjectForm"), {
  loading: () => <h1>Loading Subject Form...</h1>,
});
const ClassForm = dynamic(() => import("./forms/ClassForm"), {
  loading: () => <h1>Loading Class Form...</h1>,
});
const LessonForm = dynamic(() => import("./forms/LessonForm"), {
  loading: () => <h1>Loading Lesson Form...</h1>,
});
const ExamForm = dynamic(() => import("./forms/ExamForm"), {
  loading: () => <h1>Loading...</h1>,
});
const EventForm = dynamic(() => import("./forms/EventForm"), {
  loading: () => <h1>Loading Event Form...</h1>,
});
const AnnouncementForm = dynamic(() => import("./forms/AnnouncementForm"), {
  loading: () => <h1>Loading Announcement Form...</h1>,
});
const ParentForm = dynamic(() => import("./forms/ParentForm"), {
  loading: () => <h1>Loading Parent Form...</h1>,
});
const ResultForm = dynamic(() => import("./forms/ResultForm"), {
  loading: () => <h1>Loading Result Form...</h1>,
});
const AttendanceForm = dynamic(() => import("./forms/AttendanceForm"), {
  loading: () => <h1>Loading Attendance Form...</h1>,
});
const AssignmentForm = dynamic(() => import("./forms/AssignmentForm"), {
  loading: () => <h1>Loading Assignment Form...</h1>,
});
// TODO: OTHER FORMS

const forms: {
  [key: string]: (
    setOpen: Dispatch<SetStateAction<boolean>>,
    type: "create" | "update",
    data?: any,
    relatedData?: any
  ) => JSX.Element;
} = {
  subject: (setOpen, type, data, relatedData) => (
    <SubjectForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  class: (setOpen, type, data, relatedData) => (
    <ClassForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  lesson: (setOpen, type, data, relatedData) => (
    <LessonForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  teacher: (setOpen, type, data, relatedData) => (
    <TeacherForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  student: (setOpen, type, data, relatedData) => (
    <StudentForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  exam: (setOpen, type, data, relatedData) => (
    <ExamForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  event: (setOpen, type, data, relatedData) => (
    <EventForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  announcement: (setOpen, type, data, relatedData) => (
    <AnnouncementForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  assignment: (setOpen, type, data, relatedData) => (
    <AssignmentForm
      type={type}
      data={data}
      setOpen={setOpen}
      relatedData={relatedData}
    />
  ),
  parent: (setOpen, type, data, relatedData) => {
    try {
      console.log("=== RENDERING PARENT FORM ===");
      console.log("Parent form props:", { type, data, relatedData });
      return (
        <ParentForm
          type={type}
          data={data}
          closeModal={() => setOpen(false)}
          relatedData={relatedData}
        />
      );
    } catch (error) {
      console.error("Error rendering parent form:", error);
      return (
        <div className="p-4 text-red-500">
          Error loading parent form. Please check console for details.
        </div>
      );
    }
  },
  result: (setOpen, type, data, relatedData) => {
    try {
      console.log("=== RENDERING RESULT FORM ===");
      console.log("Result form props:", { type, data, relatedData });
      return (
        <ResultForm
          type={type}
          data={data}
          closeModal={() => setOpen(false)}
          relatedData={relatedData}
        />
      );
    } catch (error) {
      console.error("Error rendering result form:", error);
      return (
        <div className="p-4 text-red-500">
          Error loading result form. Please check console for details.
        </div>
      );
    }
  },
  attendance: (setOpen, type, data, relatedData) => {
    try {
      console.log("=== RENDERING ATTENDANCE FORM ===");
      console.log("Attendance form props:", { type, data, relatedData });
      return (
        <AttendanceForm
          type={type}
          data={data}
          closeModal={() => setOpen(false)}
          relatedData={relatedData}
        />
      );
    } catch (error) {
      console.error("Error rendering attendance form:", error);
      return (
        <div className="p-4 text-red-500">
          Error loading attendance form. Please check console for details.
        </div>
      );
    }
  },
  // TODO OTHER LIST ITEMS
};

const FormModal = ({
  table,
  type,
  data,
  id,
  relatedData,
}: FormContainerProps & { relatedData?: any }) => {
  console.log("=== FORM MODAL INIT DEBUG ===");
  console.log("Table:", table);
  console.log("Type:", type);
  console.log("Data:", data);
  console.log("ID:", id);
  console.log("=== FORM MODAL INIT DEBUG END ===");
  
  const size = type === "create" ? "w-8 h-8" : "w-7 h-7";
  const bgColor =
    type === "create"
      ? "bg-lamaYellow"
      : type === "update"
      ? "bg-lamaSky"
      : "bg-lamaPurple";

  const [open, setOpen] = useState(false);

  // Move useFormState outside to prevent re-initialization
  const [state, formAction] = useFormState(
    type === "delete" ? deleteActionMap[table] : () => ({ success: false, error: false }),
    {
      success: false,
      error: false,
    }
  );

  // Add escape key functionality
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const Form = () => {
    console.log("=== FORM MODAL DEBUG ===");
    console.log("Table:", table);
    console.log("Type:", type);
    console.log("Data:", data);
    console.log("RelatedData:", relatedData);
    console.log("Forms available:", Object.keys(forms));
    console.log("Form function exists:", typeof forms[table]);
    console.log("FormAction:", formAction);
    console.log("Delete Action Map:", deleteActionMap[table]);
    console.log("=== FORM MODAL DEBUG END ===");

    const router = useRouter();

    useEffect(() => {
      if (state.success) {
        toast(`${table} has been deleted!`);
        setOpen(false);
        router.refresh();
      }
    }, [router]);

    return type === "delete" && id ? (
      <form 
        action={formAction} 
        className="p-4 flex flex-col gap-4"
        onSubmit={(e) => {
          console.log("Delete form submitted!");
          console.log("Form data:", new FormData(e.currentTarget));
        }}
      >
        <input type="hidden" name="id" value={id} />
        <span className="text-center font-medium">
          All data will be lost. Are you sure you want to delete this {table}?
        </span>
        <button 
          type="submit" 
          className="bg-red-700 text-white py-2 px-4 rounded-md border-none w-max self-center flex items-center gap-2"
          onClick={(e) => {
            console.log("Delete button clicked!");
            console.log("ID being deleted:", id);
          }}
        >
          <Trash2 size={16} />
          Delete
        </button>
      </form>
    ) : type === "create" || type === "update" ? (
      forms[table] ? (
        forms[table](setOpen, type, data, relatedData)
      ) : (
        <div className="text-red-500 p-4">
          Form not found for table: {table}
        </div>
      )
    ) : (
      "Form not found!"
    );
  };

  return (
    <>
      <button
        className={`${size} flex items-center justify-center rounded-full ${bgColor}`}
        onClick={() => {
          console.log("=== FORM MODAL BUTTON CLICKED ===");
          console.log("Table:", table);
          console.log("Type:", type);
          console.log("Button should open modal");
          setOpen(true);
        }}
      >
        {type === "delete" ? (
          <Trash2 size={16} className="text-white" />
        ) : (
          <Image src={`/${type}.png`} alt="" width={16} height={16} />
        )}
      </button>
      {open && (
        <div 
          className="w-screen h-screen fixed left-0 top-0 bg-black bg-opacity-60 z-50 flex items-center justify-center"
          onClick={() => setOpen(false)}
        >
          <div 
            className="bg-white p-8 rounded-xl relative w-[95%] md:w-[85%] lg:w-[75%] xl:w-[65%] 2xl:w-[55%] max-h-[90vh] overflow-y-auto mx-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
              onClick={() => setOpen(false)}
              title="Close (Esc)"
            >
              <Image src="/close.png" alt="Close" width={16} height={16} />
            </button>
            
            {/* Form content */}
            <div className="mt-2">
              <Form />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

FormModal.displayName = "FormModal";

export default FormModal;
