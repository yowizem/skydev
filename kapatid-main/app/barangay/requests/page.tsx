"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { updateRequestStatus } from "@/app/actions/service-actions";
import { Search, Filter, Download } from "lucide-react";
import toast from "react-hot-toast";

type ServiceRequest = {
  id: string;
  status: string;
  created_at: string;
  request_data: any;
  admin_notes?: string;
  residents: {
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
  };
  services: {
    name: string;
    category: string;
  };
};

export default function ServiceRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<ServiceRequest[]>(
    []
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(
    null
  );
  const [adminNotes, setAdminNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, searchTerm, statusFilter]);

  const fetchRequests = async () => {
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

      // Fetch requests for this barangay's residents
      const { data: serviceRequests, error } = await supabase
        .from("service_requests")
        .select(
          `
          *,
          residents (
            first_name,
            last_name,
            email,
            contact_number
          ),
          services (
            name,
            category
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

      setRequests(serviceRequests || []);
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error("Error loading service requests");
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = requests;

    if (searchTerm) {
      filtered = filtered.filter(
        (request) =>
          request.residents.first_name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          request.residents.last_name
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          request.services.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((request) => request.status === statusFilter);
    }

    setFilteredRequests(filtered);
  };

  const handleStatusUpdate = async (requestId: string, status: string) => {
    try {
      const result = await updateRequestStatus(
        requestId,
        status,
        adminNotes || undefined
      );

      if (result.success) {
        toast.success(result.message);
        setSelectedRequest(null);
        setAdminNotes("");
        fetchRequests(); // Refresh data
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error("Failed to update request status");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800";
      case "Processing":
        return "bg-blue-100 text-blue-800";
      case "Ready":
        return "bg-green-100 text-green-800";
      case "Completed":
        return "bg-gray-100 text-gray-800";
      case "Rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading service requests...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Service Requests</h1>
        <p className="text-gray-600 mt-2">Manage resident service requests</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by resident name or service..."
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
            <option value="Pending">Pending</option>
            <option value="Processing">Processing</option>
            <option value="Ready">Ready</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Service Requests ({filteredRequests.length})
          </h3>
        </div>
        <div className="p-6">
          {filteredRequests.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No service requests found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request) => (
                <div
                  key={request.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-gray-900">
                          {request.services.name}
                        </h4>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                            request.status
                          )}`}
                        >
                          {request.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        Requested by: {request.residents.first_name}{" "}
                        {request.residents.last_name}
                      </p>
                      <p className="text-sm text-gray-600">
                        Contact: {request.residents.contact_number} •{" "}
                        {request.residents.email}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        Requested:{" "}
                        {new Date(request.created_at).toLocaleDateString()}
                      </p>

                      {/* Request Details */}
                      {request.request_data && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-md">
                          <p className="text-sm font-medium text-gray-700 mb-2">
                            Request Details:
                          </p>
                          {Object.entries(request.request_data).map(
                            ([key, value]) => (
                              <p key={key} className="text-sm text-gray-600">
                                <span className="font-medium capitalize">
                                  {key.replace("_", " ")}:
                                </span>{" "}
                                {String(value)}
                              </p>
                            )
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <button
                        onClick={() => setSelectedRequest(request)}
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
      {selectedRequest && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20 px-4">
          <div className="bg-white rounded-2xl p-6 shadow-lg max-w-md w-full">
            <h3 className="font-semibold text-lg mb-4">
              Update Request Status
            </h3>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">
                  <strong>Service:</strong> {selectedRequest.services.name}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Resident:</strong>{" "}
                  {selectedRequest.residents.first_name}{" "}
                  {selectedRequest.residents.last_name}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Notes (Optional)
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add notes or instructions..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    handleStatusUpdate(selectedRequest.id, "Processing")
                  }
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Processing
                </button>
                <button
                  onClick={() =>
                    handleStatusUpdate(selectedRequest.id, "Ready")
                  }
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  Ready
                </button>
                <button
                  onClick={() =>
                    handleStatusUpdate(selectedRequest.id, "Completed")
                  }
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                  Completed
                </button>
                <button
                  onClick={() =>
                    handleStatusUpdate(selectedRequest.id, "Rejected")
                  }
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                >
                  Rejected
                </button>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedRequest(null);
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
