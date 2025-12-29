import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const userId = formData.get("userId") as string;
    const oldFileName = formData.get("oldFileName") as string | null;

    if (!file || !userId) {
      return NextResponse.json(
        { error: "File and userId are required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Delete old file if exists
    if (oldFileName) {
      const oldFilePath = `${userId}/games/${oldFileName}`;
      await supabase.storage
        .from("m_profile_pictures")
        .remove([oldFilePath]);
    }

    // Upload new file
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${userId}/games/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("m_profile_pictures")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      return NextResponse.json(
        { error: uploadError.message },
        { status: 500 }
      );
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from("m_profile_pictures")
      .getPublicUrl(filePath);

    return NextResponse.json({ publicUrl });
  } catch (error: unknown) {
    console.error("Error uploading game thumbnail:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload file" },
      { status: 500 }
    );
  }
}
