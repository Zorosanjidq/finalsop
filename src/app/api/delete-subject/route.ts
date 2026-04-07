import { deleteSubject } from "@/lib/actions";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const id = formData.get("id") as string;
    
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const result = await deleteSubject({ success: false, error: false }, formData);
    
    if (result.success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: "Failed to delete subject" }, { status: 500 });
    }
  } catch (error) {
    console.error("Delete subject API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
