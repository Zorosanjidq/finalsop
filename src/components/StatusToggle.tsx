"use client";

import Image from "next/image";
import { useFormState, useFormStatus } from "react-dom";
import { updateTeacherStatus } from "@/lib/actions";
import { useEffect } from "react";
import { toast } from "react-toastify";

const StatusToggle = ({ teacher }: { teacher: any }) => {
  const [state, formAction] = useFormState(updateTeacherStatus, {
    success: false,
    error: false,
    message: "",
  });

  const { pending } = useFormStatus();

  useEffect(() => {
    if (state.success) {
      toast.success("Teacher status updated successfully!");
      window.location.reload(); // Refresh to show updated status
    } else if (state.error && state.message) {
      toast.error(state.message);
    }
  }, [state.success, state.error, state.message]);

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case "ACTIVE":
        return "ON_LEAVE";
      case "ON_LEAVE":
        return "RESIGNED";
      case "RESIGNED":
        return "ACTIVE";
      default:
        return "ACTIVE";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return "/more.png"; // Icon to put on leave
      case "ON_LEAVE":
        return "/delete.png"; // Icon to mark as resigned
      case "RESIGNED":
        return "/create.png"; // Icon to reactivate
      default:
        return "/more.png";
    }
  };

  const nextStatus = getNextStatus(teacher.status);
  const icon = getStatusIcon(teacher.status);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={teacher.id} />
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

export default StatusToggle;
