"use client";

import Image from "next/image";
import { useFormState, useFormStatus } from "react-dom";
import { updateStudentStatus } from "@/lib/actions";
import { useEffect } from "react";
import { toast } from "react-toastify";

const StudentStatusToggle = ({ student }: { student: any }) => {
  const [state, formAction] = useFormState(updateStudentStatus, {
    success: false,
    error: false,
    message: "",
  });

  const { pending } = useFormStatus();

  useEffect(() => {
    if (state.success) {
      toast.success("Student status updated successfully!");
      window.location.reload(); // Refresh to show updated status
    } else if (state.error && state.message) {
      toast.error(state.message);
    }
  }, [state.success, state.error, state.message]);

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case "ACTIVE":
        return "SUSPENDED";
      case "SUSPENDED":
        return "RECEIVED_TC";
      case "RECEIVED_TC":
        return "ACTIVE";
      default:
        return "ACTIVE";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "/more.png"; // Icon to discontinue
      case "DISCONTINUED":
        return "/delete.png"; // Icon to mark as received TC
      case "RECEIVED_TC":
        return "/create.png"; // Icon to reactivate
      default:
        return "/more.png";
    }
  };

  const nextStatus = getNextStatus(student.status);
  const icon = getStatusIcon(student.status);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={student.id} />
      <input type="hidden" name="status" value={nextStatus} />
      <button
        type="submit"
        disabled={pending}
        className="w-7 h-7 flex items-center justify-center rounded-full bg-lamaYellow hover:bg-lamaYellow/80 transition-colors disabled:opacity-50"
        title={`Change status to ${nextStatus}`}
      >
        <Image 
          src={icon} 
          alt="" 
          width={16} 
          height={16}
          style={{ width: 'auto', height: 'auto' }}
        />
      </button>
    </form>
  );
};

export default StudentStatusToggle;
