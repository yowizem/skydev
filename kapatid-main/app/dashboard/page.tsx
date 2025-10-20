import { createClient } from "@/utils/supabase/server";
import DashboardPage from "@/components/DashboardPage";

export default async function Dashboard() {
  const supabase = await createClient();

  try {
    // Get current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return <div>Please log in to access the dashboard</div>;
    }

    // Get resident data
    const { data: resident, error: residentError } = await supabase
      .from("residents")
      .select("*")
      .eq("email", user.email)
      .single();

    if (residentError || !resident) {
      return <div>Resident profile not found</div>;
    }

    // Get active requests for the resident
    const { data: activeRequests } = await supabase
      .from("service_requests")
      .select("*")
      .eq("resident_id", resident.id)
      .in("status", ["Pending", "Processing", "Ready"])
      .order("created_at", { ascending: false })
      .limit(5);
    console.log("activeRequests: ", activeRequests);
    // Get unread notifications count
    const { count: unreadNotifications } = await supabase
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("resident_id", resident.id)
      .eq("is_read", false);

    const now = new Date().toISOString();

    const { data: announcementsData, error } = await supabase
      .from("announcements")
      .select("*")
      .eq("barangay_id", "66742c8e-0860-44db-bd8e-3e6b0dc9d2e0")
      .eq("is_active", true)
      // .lte("start_date", now)
      // .or(`end_date.is.null,end_date.gte.${now}`)
      .order("is_urgent", { ascending: false })
      .order("created_at", { ascending: false });

    // Format announcements for the client component
    const announcements =
      announcementsData?.map((announcement) => ({
        id: announcement.id,
        title: announcement.title,
        date:
          new Date(announcement.start_date).toLocaleDateString() +
          (announcement.end_date
            ? ` • Until ${new Date(announcement.end_date).toLocaleDateString()}`
            : ""),
        details: announcement.content,
        type: announcement.type,
        isUrgent: announcement.is_urgent,
      })) || [];
    console.log("announcement: ", announcementsData);

    return (
      <DashboardPage
        user={user}
        resident={resident}
        activeRequests={activeRequests || []}
        unreadNotifications={unreadNotifications || 0}
        announcements={announcements}
      />
    );
  } catch (error) {
    console.error("Error loading dashboard:", error);
    return <div>Error loading dashboard. Please try again.</div>;
  }
}
