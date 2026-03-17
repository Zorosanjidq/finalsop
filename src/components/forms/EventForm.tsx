"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";

// Form validation schema
const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  classId: z.string().optional(),
});

type EventFormData = z.infer<typeof eventSchema>;

interface EventFormProps {
  type: "create" | "update";
  data?: any;
  setOpen: (open: boolean) => void;
  relatedData?: any;
}

const EventForm = ({ type, data, setOpen, relatedData }: EventFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: data?.title || "",
      description: data?.description || "",
      startTime: data?.startTime ? new Date(data.startTime).toISOString().slice(0, 16) : "",
      endTime: data?.endTime ? new Date(data.endTime).toISOString().slice(0, 16) : "",
      classId: data?.classId || "",
    },
  });

  const onSubmit = async (formData: EventFormData) => {
    try {
      const formPayload = new FormData();
      
      if (type === "update" && data?.id) {
        formPayload.append("id", data.id.toString());
      }
      
      formPayload.append("title", formData.title);
      formPayload.append("description", formData.description || "");
      formPayload.append("startTime", formData.startTime);
      formPayload.append("endTime", formData.endTime);
      
      if (formData.classId) {
        formPayload.append("classId", formData.classId);
      }

      // Call the appropriate server action
      const actionType = type === "create" ? "createEvent" : "updateEvent";
      const { createEvent, updateEvent } = await import("@/lib/actions");
      const action = type === "create" ? createEvent : updateEvent;
      
      const result = await action({ success: false, error: false }, formPayload);
      
      if (result.success) {
        toast(`Event ${type === "create" ? "created" : "updated"} successfully!`);
        setOpen(false);
        window.location.reload(); // Refresh to show updated data
      } else {
        toast(`Failed to ${type === "create" ? "create" : "update"} event`);
      }
    } catch (error) {
      console.error("Form submission error:", error);
      toast("An error occurred");
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Create a new event" : "Update event"}
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">Event Title</label>
          <input
            {...register("title")}
            type="text"
            placeholder="Event title"
            className="ring-[1px] ring-gray-300 p-2 rounded-md text-sm"
          />
          {errors.title?.message && (
            <p className="text-xs text-red-400">{errors.title.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">Class (Optional)</label>
          <select
            {...register("classId")}
            className="ring-[1px] ring-gray-300 p-2 rounded-md text-sm"
          >
            <option value="">No Class (General Event)</option>
            {relatedData?.classes?.map((cls: any) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">Start Time</label>
          <input
            {...register("startTime")}
            type="datetime-local"
            className="ring-[1px] ring-gray-300 p-2 rounded-md text-sm"
          />
          {errors.startTime?.message && (
            <p className="text-xs text-red-400">{errors.startTime.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">End Time</label>
          <input
            {...register("endTime")}
            type="datetime-local"
            className="ring-[1px] ring-gray-300 p-2 rounded-md text-sm"
          />
          {errors.endTime?.message && (
            <p className="text-xs text-red-400">{errors.endTime.message}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-500">Description (Optional)</label>
        <textarea
          {...register("description")}
          placeholder="Event description"
          rows={3}
          className="ring-[1px] ring-gray-300 p-2 rounded-md text-sm"
        />
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : type === "create" ? "Create" : "Update"}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
