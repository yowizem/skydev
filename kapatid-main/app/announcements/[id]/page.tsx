import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  AlertTriangle,
  Megaphone,
  HeartPulse,
  Users,
  Clock,
} from "lucide-react";
import { notFound } from "next/navigation";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function AnnouncementDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  try {
    // Get the specific announcement
    const { data: announcement, error } = await supabase
      .from("announcements")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !announcement) {
      notFound();
    }

    const getAnnouncementIcon = (type: string) => {
      switch (type) {
        case "event":
          return <Calendar className="w-6 h-6 text-orange-600" />;
        case "health":
          return <HeartPulse className="w-6 h-6 text-red-600" />;
        case "community":
          return <Users className="w-6 h-6 text-green-600" />;
        case "emergency":
          return <AlertTriangle className="w-6 h-6 text-red-600" />;
        default:
          return <Megaphone className="w-6 h-6 text-blue-600" />;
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
              href="/announcements"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Announcements
            </Link>
          </div>

          {/* Announcement Content */}
          <div
            className={`bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden ${
              announcement.is_urgent ? "border-l-4 border-red-500" : ""
            }`}
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getAnnouncementIcon(announcement.type)}
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      {announcement.title}
                    </h1>
                    <div className="flex items-center gap-3 mt-2">
                      <span
                        className={`px-3 py-1 text-sm font-medium rounded-full ${getAnnouncementColor(
                          announcement.type
                        )}`}
                      >
                        {announcement.type.charAt(0).toUpperCase() +
                          announcement.type.slice(1)}
                      </span>
                      {announcement.is_urgent && (
                        <span className="px-3 py-1 text-sm font-medium rounded-full bg-red-100 text-red-800 flex items-center gap-1">
                          <AlertTriangle className="w-4 h-4" />
                          Urgent Announcement
                        </span>
                      )}
                      <span
                        className={`px-3 py-1 text-sm font-medium rounded-full ${
                          announcement.is_active
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {announcement.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Date Information */}
              <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Posted:{" "}
                  {new Date(announcement.created_at).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  )}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  Starts:{" "}
                  {new Date(announcement.start_date).toLocaleDateString(
                    "en-US",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  )}
                </span>
                {announcement.end_date && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Ends:{" "}
                    {new Date(announcement.end_date).toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }
                    )}
                  </span>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {announcement.content}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                If you have any questions about this announcement, please
                contact your barangay office.
              </p>
            </div>
          </div>

          {/* Related Actions */}
          <div className="mt-8 flex gap-4">
            <Link
              href="/announcements"
              className="px-6 py-3 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              Back to All Announcements
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error loading announcement:", error);
    notFound();
  }
}

// Generate metadata for the page
export async function generateMetadata({ params }: PageProps) {
  const supabase = await createClient();

  try {
    const { data: announcement } = await supabase
      .from("announcements")
      .select("title")
      .eq("id", params.id)
      .single();

    return {
      title: announcement
        ? `${announcement.title} - Barangay Announcement`
        : "Announcement Not Found",
    };
  } catch (error) {
    return {
      error: true,
      title: "Announcement Not Found",
    };
  }
}
