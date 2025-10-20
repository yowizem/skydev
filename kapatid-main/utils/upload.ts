import { createClient } from "@/utils/supabase/server";

export async function uploadFile(
  bucket: "municipality-logos" | "barangay-logos" | "resident-photos",
  file: File,
  fileName: string
): Promise<string | null> {
  try {
    const supabase = await createClient();

    // Generate unique filename
    const fileExt = file.name.split(".").pop();
    const uniqueFileName = `${fileName}-${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(uniqueFileName, file);

    if (error) {
      console.error("Upload error:", error);
      return null;
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(uniqueFileName);

    return publicUrl;
  } catch (error) {
    console.error("Upload failed:", error);
    return null;
  }
}

export async function deleteFile(
  bucket: "municipality-logos" | "barangay-logos" | "resident-photos",
  filePath: string
): Promise<boolean> {
  try {
    const supabase = await createClient();

    const { error } = await supabase.storage.from(bucket).remove([filePath]);

    if (error) {
      console.error("Delete error:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Delete failed:", error);
    return false;
  }
}
