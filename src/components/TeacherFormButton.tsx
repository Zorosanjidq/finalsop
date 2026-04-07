"use client";

import { useUser } from "@clerk/nextjs";
import FormModal from "./FormModal";
import { getTeacherRelatedData } from "@/lib/actions";
import { useEffect, useState } from "react";

const TeacherFormButton = () => {
  const { user } = useUser();

  // Get role from user metadata
  const role = user?.publicMetadata?.role as string;
  const [relatedData, setRelatedData] = useState<{
    subjects: any[];
    classes: any[];
  }>({ subjects: [], classes: [] });

  useEffect(() => {
    const fetchRelatedData = async () => {
      try {
        const data = await getTeacherRelatedData();
        setRelatedData(data);
      } catch (error) {
        console.error("Error fetching teacher related data:", error);
      }
    };

    if (role === "admin") {
      fetchRelatedData();
    }
  }, [role]);

  console.log("=== TEACHER FORM BUTTON DEBUG ===");
  console.log("User object:", user);
  console.log("User publicMetadata:", user?.publicMetadata);
  console.log("Role:", role);
  console.log("Related data:", relatedData);
  console.log("Should show button:", role === "admin");
  console.log("Cache bust:", new Date().toISOString());
  console.log("=== END DEBUG ===");

  // Only show for admin users
  if (role !== "admin") {
    console.log("Button HIDDEN - not admin");
    return <div style={{ display: "none" }}>Hidden button</div>;
  }

  console.log("Button SHOWN - user is admin");
  return <FormModal table="teacher" type="create" relatedData={relatedData} />;
};

export default TeacherFormButton;
