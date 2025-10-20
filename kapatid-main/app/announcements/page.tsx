import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  AlertTriangle,
  Megaphone,
  HeartPulse,
  Users,
} from "lucide-react";

export default async function AnnouncementsPage() {
  const supabase = await createClient();

  try {
    // Get current user
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return <div>Please log in to view announcements</div>;
    }

    // Get resident data
    const { data: resident, error: residentError } = await supabase
      .from("residents")
      .select("barangay_id")
      .eq("email", user.email)
      .single();

    if (residentError || !resident) {
      return <div>Resident profile not found</div>;
    }

    // Get all active announcements for the resident's barangay
    const now = new Date().toISOString();
    const { data: announcements } = await supabase
      .from("announcements")
      .select("*")
      .eq("barangay_id", resident.barangay_id)
      .eq("is_active", true)
      //   .lte("start_date", now)
      //   .or(`end_date.is.null,end_date.gte.${now}`)
      .order("is_urgent", { ascending: false })
      .order("created_at", { ascending: false });

    const getAnnouncementIcon = (type: string) => {
      switch (type) {
        case "event":
          return <Calendar className="w-5 h-5 text-orange-600" />;
        case "health":
          return <HeartPulse className="w-5 h-5 text-red-600" />;
        case "community":
          return <Users className="w-5 h-5 text-green-600" />;
        case "emergency":
          return <AlertTriangle className="w-5 h-5 text-red-600" />;
        default:
          return <Megaphone className="w-5 h-5 text-blue-600" />;
      }
    };

    const getAnnouncementColor = (type: string) => {
      switch (type) {
        case "event":
          return "bg-orange-100 text-orange-800";
        case "health":
          return "bg-red-100 text-red-800";
        case "community":
          return "bg-green-100 text-green-800";
        case "emergency":
          return "bg-red-100 text-red-800";
        default:
          return "bg-blue-100 text-blue-800";
      }
    };

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </Link>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">
                Barangay Announcements
              </h1>
              <p className="text-gray-600 mt-2">
                Stay updated with the latest news and events from your barangay
              </p>
            </div>
          </div>

          {/* Announcements List */}
          <div className="space-y-6">
            {announcements && announcements.length > 0 ? (
              announcements.map((announcement) => (
                <Link
                  key={announcement.id}
                  href={`/announcements/${announcement.id}`}
                  className={`block bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all ${
                    announcement.is_urgent ? "border-l-4 border-red-500" : ""
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getAnnouncementIcon(announcement.type)}
                      <h2 className="text-xl font-semibold text-gray-900">
                        {announcement.title}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 text-sm font-medium rounded-full ${getAnnouncementColor(
                          announcement.type
                        )}`}
                      >
                        {announcement.type}
                      </span>
                      {announcement.is_urgent && (
                        <span className="px-3 py-1 text-sm font-medium rounded-full bg-red-100 text-red-800 flex items-center gap-1">
                          <AlertTriangle className="w-4 h-4" />
                          Urgent
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-gray-700 mb-4 line-clamp-3">
                    {announcement.content}
                  </p>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Posted:{" "}
                      {new Date(announcement.created_at).toLocaleDateString()}
                    </span>
                    <span>
                      Starts:{" "}
                      {new Date(announcement.start_date).toLocaleDateString()}
                    </span>
                    {announcement.end_date && (
                      <span>
                        Ends:{" "}
                        {new Date(announcement.end_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <span className="text-blue-600 text-sm font-medium hover:text-blue-700 transition-colors">
                      Read full announcement →
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-12 text-center">
                <Megaphone className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No announcements yet
                </h3>
                <p className="text-gray-600">
                  Check back later for updates from your barangay
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error loading announcements:", error);
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600">
            Failed to load announcements. Please try again.
          </p>
        </div>
      </div>
    );
  }
}
