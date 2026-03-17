"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";

// Form validation schema
const announcementSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  date: z.string().min(1, "Date is required"),
  classId: z.string().optional(),
});

type AnnouncementFormData = z.infer<typeof announcementSchema>;

interface AnnouncementFormProps {
  type: "create" | "update";
  data?: any;
  setOpen: (open: boolean) => void;
  relatedData?: any;
}

const AnnouncementForm = ({ type, data, setOpen, relatedData }: AnnouncementFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<AnnouncementFormData>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: data?.title || "",
      description: data?.description || "",
      date: data?.date ? new Date(data.date).toISOString().slice(0, 10) : "",
      classId: data?.classId || "",
    },
  });

  const onSubmit = async (formData: AnnouncementFormData) => {
    try {
      const formPayload = new FormData();
      
      if (type === "update" && data?.id) {
        formPayload.append("id", data.id.toString());
      }
      
      formPayload.append("title", formData.title);
      formPayload.append("description", formData.description);
      formPayload.append("date", formData.date);
      
      if (formData.classId) {
        formPayload.append("classId", formData.classId);
      }

      // Call the appropriate server action
      const { createAnnouncement, updateAnnouncement } = await import("@/lib/actions");
      const action = type === "create" ? createAnnouncement : updateAnnouncement;
      
      const result = await action({ success: false, error: false }, formPayload);
      
      if (result.success) {
        toast(`Announcement ${type === "create" ? "created" : "updated"} successfully!`);
        setOpen(false);
        window.location.reload(); // Refresh to show updated data
      } else {
        toast(`Failed to ${type === "create" ? "create" : "update"} announcement`);
      }
    } catch (error) {
      console.error("Form submission error:", error);
      toast("An error occurred");
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Create a new announcement" : "Update announcement"}
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">Announcement Title</label>
          <input
            {...register("title")}
            type="text"
            placeholder="Announcement title"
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
            <option value="">No Class (General Announcement)</option>
            {relatedData?.classes?.map((cls: any) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs text-gray-500">Date</label>
          <input
            {...register("date")}
            type="date"
            className="ring-[1px] ring-gray-300 p-2 rounded-md text-sm"
          />
          {errors.date?.message && (
            <p className="text-xs text-red-400">{errors.date.message}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-500">Description</label>
        <textarea
          {...register("description")}
          placeholder="Announcement description"
          rows={4}
          className="ring-[1px] ring-gray-300 p-2 rounded-md text-sm"
        />
        {errors.description?.message && (
          <p className="text-xs text-red-400">{errors.description.message}</p>
        )}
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

export default AnnouncementForm;
