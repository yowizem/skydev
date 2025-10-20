"use server";

import { createClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!
);

export async function createServiceRequest(
  residentId: string,
  serviceId: string,
  requestData: any
) {
  try {
    console.log("📝 Creating service request:", {
      residentId,
      serviceId,
      requestData,
    });

    // Create service request
    const { data: request, error } = await supabase
      .from("service_requests")
      .insert([
        {
          resident_id: residentId,
          service_id: serviceId,
          request_data: requestData,
          status: "Pending",
        },
      ])
      .select(
        `
        *,
        services (
          name,
          category
        )
      `
      )
      .single();

    if (error) {
      console.error("❌ Error creating service request:", error);
      return { success: false, message: error.message };
    }

    // Create notification for the resident
    await supabase.from("notifications").insert([
      {
        resident_id: residentId,
        title: `Service Request Submitted`,
        message: `Your ${request.services.name} request has been submitted and is pending review.`,
        type: "info",
        related_request_id: request.id,
      },
    ]);

    console.log("✅ Service request created:", request);

    revalidatePath("/inquiry");
    revalidatePath("/notification ");

    return {
      success: true,
      message: "Service request submitted successfully!",
      request,
    };
  } catch (error: any) {
    console.error("💥 Error creating service request:", error);
    return {
      success: false,
      message: error.message || "Failed to submit service request",
    };
  }
}

export async function updateRequestStatus(
  requestId: string,
  status: string,
  adminNotes?: string
) {
  try {
    const { data: request, error } = await supabase
      .from("service_requests")
      .update({
        status,
        admin_notes: adminNotes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", requestId)
      .select(
        `
        *,
        residents (
          id,
          first_name,
          last_name,
          email
        ),
        services (
          name
        )
      `
      )
      .single();

    if (error) throw error;

    // Create notification for resident
    let notificationMessage = "";
    let notificationType = "info";

    switch (status) {
      case "Processing":
        notificationMessage = `Your ${request.services.name} request is now being processed.`;
        break;
      case "Ready":
        notificationMessage = `Your ${request.services.name} is ready for pick-up at the Barangay Hall.`;
        notificationType = "success";
        break;
      case "Completed":
        notificationMessage = `Your ${request.services.name} request has been completed.`;
        notificationType = "success";
        break;
      case "Rejected":
        notificationMessage = `Your ${
          request.services.name
        } request was rejected. ${adminNotes || ""}`;
        notificationType = "error";
        break;
    }

    await supabase.from("notifications").insert([
      {
        resident_id: request.residents.id,
        title: `Request ${status}`,
        message: notificationMessage,
        type: notificationType,
        related_request_id: requestId,
      },
    ]);

    revalidatePath("/barangay/requests");
    revalidatePath("/inquiry");

    return {
      success: true,
      message: `Request ${status.toLowerCase()} successfully`,
    };
  } catch (error: any) {
    console.error("Error updating request status:", error);
    return { success: false, message: error.message };
  }
}

export async function getServices() {
  const { data: services, error } = await supabase
    .from("services")
    .select("*")
    .eq("is_active", true)
    .order("category", { ascending: true });

  if (error) {
    console.error("Error fetching services:", error);
    return [];
  }

  return services || [];
}
