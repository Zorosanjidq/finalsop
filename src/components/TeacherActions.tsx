"use client";

import { Eye, Edit, Pause, CheckCircle, UserX, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { updateTeacherStatus, getTeacherRelatedData } from "@/lib/actions";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import TeacherForm from "./forms/TeacherForm";

const TeacherActions = ({ teacher }: { teacher: any }) => {
  const [state, formAction] = useFormState(updateTeacherStatus, {
    success: false,
    error: false,
    message: "",
  });

  const { pending } = useFormStatus();
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [relatedData, setRelatedData] = useState<{
    subjects: { id: number; name: string }[];
    classes: { id: number; name: string }[];
  }>({ subjects: [], classes: [] });

  // Fetch subjects and classes data when modal opens
  useEffect(() => {
    if (showEditModal) {
      const fetchData = async () => {
        try {
          const data = await getTeacherRelatedData();
          setRelatedData({ subjects: data.subjects, classes: data.classes });
        } catch (error) {
          console.error("Error fetching subjects and classes:", error);
        }
      };
      fetchData();
    }
  }, [showEditModal]);

  useEffect(() => {
    if (state.success) {
      toast.success("Teacher status updated successfully!");
      window.location.reload();
    } else if (state.error && state.message) {
      toast.error(state.message);
    }
  }, [state.success, state.error, state.message]);

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case "ACTIVE":
        return {
          status: "ON_LEAVE",
          label: "Put on Leave",
          icon: Pause,
          color: "yellow",
        };
      case "ON_LEAVE":
        return {
          status: "RESIGNED",
          label: "Mark as Resigned",
          icon: UserX,
          color: "red",
        };
      case "RESIGNED":
        return {
          status: "ACTIVE",
          label: "Reactivate",
          icon: RotateCcw,
          color: "green",
        };
      default:
        return {
          status: "ACTIVE",
          label: "Activate",
          icon: CheckCircle,
          color: "green",
        };
    }
  };

  const nextStatus = getNextStatus(teacher.status);

  const handleStatusChange = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("id", teacher.id.toString());
    formData.append("status", nextStatus.status);

    // Call form action with proper parameters
    formAction(formData);
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {/* View Button */}
        <Link
          href={`/list/teachers/${teacher.id}`}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-blue-100 hover:bg-blue-200 transition-colors"
          title="View Details"
        >
          <Eye size={14} className="text-blue-600" />
        </Link>

        {/* Edit Button */}
        <button
          onClick={() => setShowEditModal(true)}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-green-100 hover:bg-green-200 transition-colors"
          title="Edit Teacher"
        >
          <Edit size={14} className="text-green-600" />
        </button>

        {/* Status Toggle Button */}
        <form action={formAction}>
          <input type="hidden" name="id" value={teacher.id} />
          <input type="hidden" name="status" value={nextStatus.status} />
          <button
            type="submit"
            disabled={pending}
            className={`w-7 h-7 flex items-center justify-center rounded-full bg-${nextStatus.color}-100 hover:bg-${nextStatus.color}-200 transition-colors disabled:opacity-50`}
            title={nextStatus.label}
          >
            <nextStatus.icon
              size={14}
              className={`text-${nextStatus.color}-600`}
            />
          </button>
        </form>
      </div>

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
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>

            {/* Form content */}
            <div className="p-6">
              <TeacherForm
                type="update"
                data={teacher}
                setOpen={setShowEditModal}
                relatedData={relatedData}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TeacherActions;
