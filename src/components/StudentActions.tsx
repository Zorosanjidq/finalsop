"use client";

import { Eye, Edit, UserX, UserCheck, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { updateStudentStatus, getStudentRelatedData } from "@/lib/actions";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import StudentForm from "./forms/StudentForm";

const StudentActions = ({ student }: { student: any }) => {
  const [state, formAction] = useFormState(updateStudentStatus, {
    success: false,
    error: false,
    message: "",
  });

  const { pending } = useFormStatus();
  const [showEditModal, setShowEditModal] = useState(false);
  const [relatedData, setRelatedData] = useState<{ classes: any[], grades: any[] }>({ classes: [], grades: [] });

  useEffect(() => {
    if (state.success) {
      toast.success("Student status updated successfully!");
      window.location.reload();
    } else if (state.error && state.message) {
      toast.error(state.message);
    }
  }, [state.success, state.error, state.message]);

  useEffect(() => {
    if (showEditModal) {
      const fetchRelatedData = async () => {
        try {
          const data = await getStudentRelatedData();
          setRelatedData(data);
        } catch (error) {
          console.error("Error fetching related data:", error);
          toast.error("Failed to load form data");
        }
      };
      fetchRelatedData();
    }
  }, [showEditModal]);

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case "ACTIVE":
        return { status: "SUSPENDED", label: "Suspend", icon: UserX, color: "yellow" };
      case "SUSPENDED":
        return { status: "RECEIVED_TC", label: "Mark as Received TC", icon: UserCheck, color: "green" };
      case "RECEIVED_TC":
        return { status: "ACTIVE", label: "Reactivate", icon: RotateCcw, color: "blue" };
      default:
        return { status: "ACTIVE", label: "Activate", icon: UserCheck, color: "green" };
    }
  };

  const nextStatus = getNextStatus(student.status);

  const handleStatusChange = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("id", student.id.toString());
    formData.append("status", nextStatus.status);
    formAction(formData);
  };

  return (
    <div className="flex items-center gap-2">
      {/* View Button */}
      <Link href={`/list/students/${student.id}`}>
        <button
          className="w-7 h-7 flex items-center justify-center rounded-full bg-lamaSky hover:bg-lamaSky/80 transition-colors"
          title="View Student"
        >
          <Eye size={14} className="text-white" />
        </button>
      </Link>

      {/* Edit Button */}
      <button
        onClick={() => setShowEditModal(true)}
        className="w-7 h-7 flex items-center justify-center rounded-full bg-green-100 hover:bg-green-200 transition-colors"
        title="Edit Student"
      >
        <Edit size={14} className="text-green-600" />
      </button>

      {/* Status Toggle Button */}
      <form onSubmit={handleStatusChange}>
        <input type="hidden" name="id" value={student.id} />
        <input type="hidden" name="status" value={nextStatus.status} />
        <button
          type="submit"
          disabled={pending}
          className={`w-7 h-7 flex items-center justify-center rounded-full bg-${nextStatus.color}-100 hover:bg-${nextStatus.color}-200 transition-colors disabled:opacity-50`}
          title={nextStatus.label}
        >
          <nextStatus.icon size={14} className={`text-${nextStatus.color}-600`} />
        </button>
      </form>

      {/* Edit Modal */}
      {showEditModal && (
        <div 
          className="w-screen h-screen fixed left-0 top-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4"
          onClick={() => setShowEditModal(false)}
        >
          <div 
            className="bg-white rounded-md relative w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors z-10"
              onClick={() => setShowEditModal(false)}
              title="Close (Esc)"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            
            {/* Form content */}
            <div className="p-6">
              <StudentForm
                type="update"
                data={student}
                setOpen={setShowEditModal}
                relatedData={relatedData}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentActions;
