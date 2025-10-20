"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Search } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

type Concern = {
  id: string;
  type: string;
  title: string;
  description: string;
  location: string;
  urgency: string;
  status: string;
  admin_notes?: string;
  created_at: string;
  residents: {
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
  };
};

export default function ConcernsPage() {
  const [concerns, setConcerns] = useState<Concern[]>([]);
  const [filteredConcerns, setFilteredConcerns] = useState<Concern[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [selectedConcern, setSelectedConcern] = useState<Concern | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchConcerns();
  }, []);

  useEffect(() => {
    filterConcerns();
  }, [concerns, searchTerm, statusFilter, urgencyFilter]);

  const fetchConcerns = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // Get barangay ID
      const { data: barangay } = await supabase
        .from("barangays")
        .select("id")
        .eq("email", user.email)
        .single();

      if (!barangay) return;

      // Fetch concerns for this barangay's residents
      const { data: residentConcerns, error } = await supabase
        .from("concerns")
        .select(
          `
          *,
          residents (
            first_name,
            last_name,
            email,
            contact_number
          )
        `
        )
        .in(
          "resident_id",
          await supabase
            .from("residents")
            .select("id")
            .eq("barangay_id", barangay.id)
            .then(({ data }) => data?.map((r) => r.id) || [])
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      setConcerns(residentConcerns || []);
    } catch (error) {
      console.error("Error fetching concerns:", error);
      toast.error("Error loading concerns");
    } finally {
      setLoading(false);
    }
  };

  const filterConcerns = () => {
    let filtered = concerns;

    if (searchTerm) {
      filtered = filtered.filter(
        (concern) =>
          concern.residents.first_name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          concern.residents.last_name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          concern.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          concern.type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((concern) => concern.status === statusFilter);
    }

    if (urgencyFilter !== "all") {
      filtered = filtered.filter(
        (concern) => concern.urgency === urgencyFilter
      );
    }

    setFilteredConcerns(filtered);
  };

  const updateConcernStatus = async (
    concernId: string,
    status: string,
    notes?: string
  ) => {
    try {
      const { error } = await supabase
        .from("concerns")
        .update({
          status,
          admin_notes: notes,
          updated_at: new Date().toISOString(),
        })
        .eq("id", concernId);

      if (error) throw error;

      toast.success(`Concern ${status.toLowerCase()} successfully`);
      setSelectedConcern(null);
      setAdminNotes("");
      fetchConcerns(); // Refresh data
    } catch (error) {
      toast.error("Failed to update concern status");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Submitted":
        return "bg-yellow-100 text-yellow-800";
      case "Under Review":
        return "bg-blue-100 text-blue-800";
      case "In Progress":
        return "bg-orange-100 text-orange-800";
      case "Resolved":
        return "bg-green-100 text-green-800";
      case "Closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "Emergency":
        return "bg-red-100 text-red-800";
      case "High":
        return "bg-orange-100 text-orange-800";
      case "Medium":
        return "bg-yellow-100 text-yellow-800";
      case "Low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading concerns...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Resident Concerns</h1>
        <p className="text-gray-600 mt-2">
          Manage and respond to resident concerns
        </p>
      </div>
      <Link
        href="/barangay"
        className="inline-block mt-4 text-blue-600 hover:text-blue-700 mb-4"
      >
        ← Back to Dashboard
      </Link>
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by resident name, title, or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="Submitted">Submitted</option>
            <option value="Under Review">Under Review</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
          <select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Urgency</option>
            <option value="Emergency">Emergency</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Concerns List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Concerns ({filteredConcerns.length})
          </h3>
        </div>
        <div className="p-6">
          {filteredConcerns.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No concerns found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredConcerns.map((concern) => (
                <div
                  key={concern.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-gray-900">
                          {concern.title}
                        </h4>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                            concern.status
                          )}`}
                        >
                          {concern.status}
                        </span>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getUrgencyColor(
                            concern.urgency
                          )}`}
                        >
                          {concern.urgency}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Type:</strong> {concern.type}
                      </p>
                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Description:</strong> {concern.description}
                      </p>
                      {concern.location && (
                        <p className="text-sm text-gray-600 mb-2">
                          <strong>Location:</strong> {concern.location}
                        </p>
                      )}
                      <p className="text-sm text-gray-600">
                        <strong>Reported by:</strong>{" "}
                        {concern.residents.first_name}{" "}
                        {concern.residents.last_name}
                      </p>
                      <p className="text-sm text-gray-600">
                        <strong>Contact:</strong>{" "}
                        {concern.residents.contact_number} •{" "}
                        {concern.residents.email}
                      </p>
                      {concern.admin_notes && (
                        <div className="mt-2 p-2 bg-blue-50 rounded-md">
                          <p className="text-sm font-medium text-blue-700">
                            Admin Notes:
                          </p>
                          <p className="text-sm text-blue-600">
                            {concern.admin_notes}
                          </p>
                        </div>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        Reported:{" "}
                        {new Date(concern.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <button
                        onClick={() => setSelectedConcern(concern)}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                      >
                        Update Status
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Update Status Modal */}
      {selectedConcern && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20 px-4">
          <div className="bg-white rounded-2xl p-6 shadow-lg max-w-md w-full">
            <h3 className="font-semibold text-lg mb-4">
              Update Concern Status
            </h3>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">
                  <strong>Concern:</strong> {selectedConcern.title}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Resident:</strong>{" "}
                  {selectedConcern.residents.first_name}{" "}
                  {selectedConcern.residents.last_name}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Current Status:</strong> {selectedConcern.status}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes (Optional)
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add notes or updates for the resident..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    updateConcernStatus(
                      selectedConcern.id,
                      "Under Review",
                      adminNotes
                    )
                  }
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Under Review
                </button>
                <button
                  onClick={() =>
                    updateConcernStatus(
                      selectedConcern.id,
                      "In Progress",
                      adminNotes
                    )
                  }
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
                >
                  In Progress
                </button>
                <button
                  onClick={() =>
                    updateConcernStatus(
                      selectedConcern.id,
                      "Resolved",
                      adminNotes
                    )
                  }
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  Resolved
                </button>
                <button
                  onClick={() =>
                    updateConcernStatus(
                      selectedConcern.id,
                      "Closed",
                      adminNotes
                    )
                  }
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                  Closed
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedConcern(null);
                setAdminNotes("");
              }}
              className="mt-4 w-full py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
