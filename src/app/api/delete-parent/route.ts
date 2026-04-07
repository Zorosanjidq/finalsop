import { deleteParent } from "@/lib/actions";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const id = formData.get("id") as string;
    
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const result = await deleteParent({ success: false, error: false }, formData);
    
    if (result.success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: "Failed to delete parent" }, { status: 500 });
    }
  } catch (error) {
    console.error("Delete parent API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
