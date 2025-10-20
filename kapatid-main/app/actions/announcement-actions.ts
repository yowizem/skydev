"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!
);

export async function createAnnouncement(
  barangayId: string,
  formData: FormData
) {
  try {
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const type = formData.get("type") as string;
    const isUrgent = formData.get("is_urgent") === "on";
    const startDate = formData.get("start_date") as string;
    const endDate = formData.get("end_date") as string;

    console.log(" Creating announcement:", {
      title,
      type,
      isUrgent,
      barangayId,
    });

    // Validate required fields
    if (!title?.trim() || !content?.trim()) {
      return { success: false, message: "Title and content are required" };
    }

    // Create announcement
    const { data: announcement, error } = await supabase
      .from("announcements")
      .insert([
        {
          barangay_id: barangayId,
          title: title.trim(),
          content: content.trim(),
          type: type || "info",
          is_urgent: isUrgent,
          is_active: true,
          start_date: startDate
            ? new Date(startDate).toISOString()
            : new Date().toISOString(),
          end_date: endDate ? new Date(endDate).toISOString() : null,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating announcement:", error);
      return { success: false, message: error.message };
    }

    console.log("Announcement created:", announcement);

    const { data: residents } = await supabase
      .from("residents")
      .select("id")
      .eq("barangay_id", barangayId);

    if (residents && residents.length > 0) {
      const notifications = residents.map((resident) => ({
        resident_id: resident.id,
        title: `New Announcement: ${title}`,
        message:
          content.length > 100 ? content.substring(0, 100) + "..." : content,
        type: isUrgent ? "warning" : "info",
        related_announcement_id: announcement.id,
      }));

      await supabase.from("notifications").insert(notifications);
      console.log(
        `📨 Created ${notifications.length} notifications for residents`
      );
    }

    revalidatePath("/barangay/announcements");
    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Announcement created successfully!",
      announcement,
    };
  } catch (error: any) {
    console.error("Error creating announcement:", error);
    return {
      success: false,
      message: error.message || "Failed to create announcement",
    };
  }
}

export async function getBarangayAnnouncements(barangayId: string) {
  try {
    const { data: announcements, error } = await supabase
      .from("announcements")
      .select("*")
      .eq("barangay_id", barangayId)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return announcements || [];
  } catch (error) {
    console.error("Error fetching announcements:", error);
    return [];
  }
}

export async function getResidentAnnouncements(residentId: string) {
  try {
    // Get resident's barangay
    const { data: resident, error: residentError } = await supabase
      .from("residents")
      .select("barangay_id")
      .eq("id", residentId)
      .single();

    if (residentError) throw residentError;

    // Get active announcements for the barangay
    const now = new Date().toISOString();
    const { data: announcements, error } = await supabase
      .from("announcements")
      .select("*")
      .eq("barangay_id", resident.barangay_id)
      .eq("is_active", true)
      .lte("start_date", now)
      .or(`end_date.is.null,end_date.gte.${now}`)
      .order("is_urgent", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) throw error;

    return announcements || [];
  } catch (error) {
    console.error("Error fetching resident announcements:", error);
    return [];
  }
}

export async function updateAnnouncement(
  announcementId: string,
  formData: FormData
) {
  try {
    const title = formData.get("title") as string;
    const content = formData.get("content") as string;
    const type = formData.get("type") as string;
    const isUrgent = formData.get("is_urgent") === "on";
    const isActive = formData.get("is_active") === "on";
    const startDate = formData.get("start_date") as string;
    const endDate = formData.get("end_date") as string;

    const { error } = await supabase
      .from("announcements")
      .update({
        title: title.trim(),
        content: content.trim(),
        type,
        is_urgent: isUrgent,
        is_active: isActive,
        start_date: startDate ? new Date(startDate).toISOString() : null,
        end_date: endDate ? new Date(endDate).toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", announcementId);

    if (error) throw error;

    revalidatePath("/barangay/announcements");
    return { success: true, message: "Announcement updated successfully!" };
  } catch (error: any) {
    console.error("Error updating announcement:", error);
    return { success: false, message: error.message };
  }
}

export async function deleteAnnouncement(announcementId: string) {
  try {
    const { error } = await supabase
      .from("announcements")
      .delete()
      .eq("id", announcementId);

    if (error) throw error;

    revalidatePath("/barangay/announcements");
    return { success: true, message: "Announcement deleted successfully!" };
  } catch (error: any) {
    console.error("Error deleting announcement:", error);
    return { success: false, message: error.message };
  }
}
