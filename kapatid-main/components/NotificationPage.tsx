"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import {
  FileText,
  AlertTriangle,
  Bell,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";

type Notification = {
  id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  related_request_id?: string;
  service_requests?: {
    services: {
      name: string;
    };
    status: string;
  };
};

const notificationIcons: { [key: string]: React.ReactNode } = {
  info: <Bell className="w-6 h-6 text-blue-500" />,
  success: <CheckCircle className="w-6 h-6 text-green-500" />,
  warning: <AlertTriangle className="w-6 h-6 text-yellow-500" />,
  error: <XCircle className="w-6 h-6 text-red-500" />,
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "Pending":
      return <Clock className="w-4 h-4 text-yellow-500" />;
    case "Processing":
      return <FileText className="w-4 h-4 text-blue-500" />;
    case "Ready":
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    case "Completed":
      return <CheckCircle className="w-4 h-4 text-gray-500" />;
    default:
      return <Bell className="w-4 h-4 text-gray-500" />;
  }
};

export default function NotificationPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedNotif, setSelectedNotif] = useState<Notification | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data: resident } = await supabase
        .from("residents")
        .select("id")
        .eq("email", user.email)
        .single();

      if (!resident) return;

      // Fetch notifications with related service request data
      const { data: notifs, error } = await supabase
        .from("notifications")
        .select(
          `
          *,
          service_requests (
            status,
            services (
              name
            )
          )
        `
        )
        .eq("resident_id", resident.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setNotifications(notifs || []);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notificationId);

      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === notificationId ? { ...notif, is_read: true } : notif
        )
      );
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: resident } = await supabase
        .from("residents")
        .select("id")
        .eq("email", user.email)
        .single();

      if (!resident) return;

      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("resident_id", resident.id)
        .eq("is_read", false);

      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, is_read: true }))
      );
      toast.success("All notifications marked as read");
    } catch (error) {
      console.error("Error marking all as read:", error);
      toast.error("Failed to mark all as read");
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      const minutes = Math.floor(diffInHours * 60);
      return minutes < 1 ? "Just now" : `${minutes}m ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)}h ago`;
    } else {
      return `${Math.floor(diffInHours / 24)}d ago`;
    }
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  if (loading) {
    return (
      <div className="min-h-screen  flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen  flex flex-col">
      <main className="px-4 pb-24 w-full max-w-3xl mx-auto flex-1 py-6">
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Notifications
              </h1>
              <p className="text-gray-600 mt-2">
                {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Mark all read
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {notifications.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">No notifications yet</p>
              <p className="text-gray-400 text-sm">
                You&apos;ll see updates about your service requests and barangay
                announcements here
              </p>
            </div>
          ) : (
            notifications.map((notif) => (
              <button
                key={notif.id}
                onClick={() => {
                  setSelectedNotif(notif);
                  if (!notif.is_read) {
                    markAsRead(notif.id);
                  }
                }}
                className={`flex items-start gap-4 bg-white rounded-2xl p-5 shadow-md text-left hover:bg-gray-50 active:scale-[0.98] transition border ${
                  notif.is_read
                    ? "border-gray-200"
                    : "border-blue-400 bg-blue-50"
                }`}
              >
                <div className="flex-shrink-0 mt-1">
                  {notificationIcons[notif.type] || (
                    <Bell className="w-6 h-6 text-gray-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <p
                      className={`text-base font-medium ${
                        notif.is_read ? "text-gray-800" : "text-gray-900"
                      }`}
                    >
                      {notif.title}
                    </p>
                    {notif.service_requests && (
                      <div className="flex items-center gap-1 ml-2">
                        {getStatusIcon(notif.service_requests.status)}
                        <span className="text-xs text-gray-500 capitalize">
                          {notif.service_requests.status}
                        </span>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2 leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {formatTime(notif.created_at)}
                    </span>
                    {notif.service_requests && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                        {notif.service_requests.services.name}
                      </span>
                    )}
                  </div>
                </div>
                {!notif.is_read && (
                  <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></span>
                )}
              </button>
            ))
          )}
        </div>
      </main>

      {/* Notification Detail Modal */}
      {selectedNotif && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20 px-4">
          <div className="bg-white rounded-2xl p-6 shadow-lg max-w-md w-full">
            <div className="flex items-center gap-3 mb-4">
              {notificationIcons[selectedNotif.type] || (
                <Bell className="w-6 h-6 text-gray-500" />
              )}
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-gray-900">
                  {selectedNotif.title}
                </h3>
                <p className="text-xs text-gray-500">
                  {formatTime(selectedNotif.created_at)}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-gray-700 leading-relaxed">
                {selectedNotif.message}
              </p>
            </div>

            {selectedNotif.service_requests && (
              <div className="border-t pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Service:</span>
                  <span className="font-medium">
                    {selectedNotif.service_requests.services.name}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm mt-2">
                  <span className="text-gray-600">Status:</span>
                  <span className="flex items-center gap-1">
                    {getStatusIcon(selectedNotif.service_requests.status)}
                    <span className="capitalize">
                      {selectedNotif.service_requests.status}
                    </span>
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={() => setSelectedNotif(null)}
              className="mt-6 w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
