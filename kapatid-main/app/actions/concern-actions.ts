"use server";

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!
);

export async function submitConcern(
  residentId: string,
  concernData: {
    type: string;
    title: string;
    description: string;
    location?: string;
    urgency: string;
  }
) {
  try {
    console.log("📝 Submitting concern:", { residentId, concernData });

    const { data: concern, error } = await supabase
      .from("concerns")
      .insert([
        {
          resident_id: residentId,
          ...concernData,
          status: "Submitted",
        },
      ])
      .select(
        `
        *,
        residents (
          first_name,
          last_name
        )
      `
      )
      .single();

    if (error) {
      console.error("❌ Error submitting concern:", error);
      return { success: false, message: error.message };
    }

    // Create notification for the residegnt
    await supabase.from("notifications").insert([
      {
        resident_id: residentId,
        title: `Concern Submitted`,
        message: `Your ${concernData.type} concern has been submitted and is under review.`,
        type: "info",
      },
    ]);

    console.log("Concern submitted:", concern);

    return {
      success: true,
      message: "Concern submitted successfully!",
      concern,
    };
  } catch (error: any) {
    console.error("Error submitting concern:", error);
    return {
      success: false,
      message: error.message || "Failed to submit concern",
    };
  }
}

export async function getUnreadNotificationCount(residentId: string) {
  const { count, error } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("resident_id", residentId)
    .eq("is_read", false);

  if (error) {
    console.error("Error fetching notification count:", error);
    return 0;
  }

  return count || 0;
}
