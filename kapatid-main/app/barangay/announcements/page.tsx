"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  createAnnouncement,
  getBarangayAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
} from "@/app/actions/announcement-actions";
import {
  Plus,
  Megaphone,
  Edit,
  Trash2,
  Calendar,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";

type Announcement = {
  id: string;
  title: string;
  content: string;
  type: string;
  is_urgent: boolean;
  is_active: boolean;
  start_date: string;
  end_date: string | null;
  created_at: string;
};

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] =
    useState<Announcement | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: barangay } = await supabase
        .from("barangays")
        .select("id")
        .eq("email", user.email)
        .single();

      if (!barangay) return;

      const announcementsData = await getBarangayAnnouncements(barangay.id);
      setAnnouncements(announcementsData);
    } catch (error) {
      console.error("Error fetching announcements:", error);
      toast.error("Error loading announcements");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAnnouncement = async (formData: FormData) => {
    setSubmitting(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: barangay } = await supabase
        .from("barangays")
        .select("id")
        .eq("email", user.email)
        .single();

      if (!barangay) return;

      const result = await createAnnouncement(barangay.id, formData);

      if (result.success) {
        toast.success(result.message);
        setShowCreateForm(false);
        fetchAnnouncements();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Failed to create announcement");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateAnnouncement = async (formData: FormData) => {
    if (!editingAnnouncement) return;

    setSubmitting(true);

    try {
      const result = await updateAnnouncement(editingAnnouncement.id, formData);

      if (result.success) {
        toast.success(result.message);
        setEditingAnnouncement(null);
        fetchAnnouncements();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Failed to update announcement");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = async (announcementId: string) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return;

    try {
      const result = await deleteAnnouncement(announcementId);

      if (result.success) {
        toast.success(result.message);
        fetchAnnouncements();
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Failed to delete announcement");
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "emergency":
        return "bg-red-100 text-red-800";
      case "event":
        return "bg-blue-100 text-blue-800";
      case "health":
        return "bg-green-100 text-green-800";
      case "community":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "emergency":
        return <AlertTriangle className="w-4 h-4" />;
      case "event":
        return <Calendar className="w-4 h-4" />;
      case "health":
        return <Megaphone className="w-4 h-4" />;
      default:
        return <Megaphone className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading announcements...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Announcements</h1>
          <p className="text-gray-600 mt-2">
            Create and manage barangay announcements
          </p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Announcement
        </button>
      </div>

      {/* Announcements List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Active Announcements ({announcements.length})
          </h3>
        </div>

        <div className="p-6">
          {announcements.length === 0 ? (
            <div className="text-center py-12">
              <Megaphone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No announcements yet</p>
              <button
                onClick={() => setShowCreateForm(true)}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create First Announcement
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className={`border rounded-lg p-6 ${
                    announcement.is_urgent
                      ? "border-red-300 bg-red-50"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      {announcement.is_urgent && (
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                      )}
                      <h4 className="text-lg font-semibold text-gray-900">
                        {announcement.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full flex items-center gap-1 ${getTypeColor(
                          announcement.type
                        )}`}
                      >
                        {getTypeIcon(announcement.type)}
                        {announcement.type}
                      </span>

                      <div className="flex gap-1">
                        <button
                          onClick={() => setEditingAnnouncement(announcement)}
                          className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            handleDeleteAnnouncement(announcement.id)
                          }
                          className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-4 whitespace-pre-wrap">
                    {announcement.content}
                  </p>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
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
                    <span>
                      Created:{" "}
                      {new Date(announcement.created_at).toLocaleDateString()}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        announcement.is_active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {announcement.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Announcement Modal */}
      {(showCreateForm || editingAnnouncement) && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20 px-4 py-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="font-semibold text-lg mb-4">
              {editingAnnouncement
                ? "Edit Announcement"
                : "Create New Announcement"}
            </h2>

            <form
              action={
                editingAnnouncement
                  ? handleUpdateAnnouncement
                  : handleCreateAnnouncement
              }
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  defaultValue={editingAnnouncement?.title}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter announcement title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Content *
                </label>
                <textarea
                  name="content"
                  defaultValue={editingAnnouncement?.content}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter announcement content..."
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    name="type"
                    defaultValue={editingAnnouncement?.type || "info"}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="info">General Information</option>
                    <option value="event">Event</option>
                    <option value="health">Health</option>
                    <option value="community">Community</option>
                    <option value="emergency">Emergency</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="datetime-local"
                    name="start_date"
                    defaultValue={
                      editingAnnouncement?.start_date
                        ? new Date(editingAnnouncement.start_date)
                            .toISOString()
                            .slice(0, 16)
                        : ""
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    name="end_date"
                    defaultValue={
                      editingAnnouncement?.end_date
                        ? new Date(editingAnnouncement.end_date)
                            .toISOString()
                            .slice(0, 16)
                        : ""
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="is_urgent"
                      defaultChecked={editingAnnouncement?.is_urgent}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Urgent Announcement
                    </span>
                  </label>

                  {editingAnnouncement && (
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        name="is_active"
                        defaultChecked={editingAnnouncement?.is_active}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Active
                      </span>
                    </label>
                  )}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setEditingAnnouncement(null);
                  }}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      {editingAnnouncement ? "Updating..." : "Creating..."}
                    </>
                  ) : editingAnnouncement ? (
                    "Update Announcement"
                  ) : (
                    "Create Announcement"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
