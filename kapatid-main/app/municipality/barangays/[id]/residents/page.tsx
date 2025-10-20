"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { Download, Search } from "lucide-react";

interface PageProps {
  params: {
    id: string;
  };
}

interface Resident {
  id: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  resident_unique_id: string;
  email: string;
  gender: string;
  contact_number: string;
  birth_date: string;
  civil_status: string;
  verification_status: string;
  created_at: string;
}

export default function BarangayResidentsPage({ params }: PageProps) {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [barangay, setBarangay] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch barangay details
      const { data: barangayData } = await supabase
        .from("barangays")
        .select("name")
        .eq("id", params.id)
        .single();

      setBarangay(barangayData);

      // Fetch residents
      const { data: residentsData } = await supabase
        .from("residents")
        .select("*")
        .eq("barangay_id", params.id)
        .order("created_at", { ascending: false });

      setResidents(residentsData || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredResidents = residents.filter(
    (resident) =>
      resident.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resident.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resident.resident_unique_id
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      resident.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportToCSV = () => {
    const headers = [
      "Resident ID",
      "First Name",
      "Middle Name",
      "Last Name",
      "Gender",
      "Email",
      "Contact Number",
      "Birth Date",
      "Civil Status",
      "Verification Status",
    ];

    const csvData = filteredResidents.map((resident) => [
      resident.resident_unique_id,
      resident.first_name,
      resident.middle_name || "",
      resident.last_name,
      resident.gender,
      resident.email,
      resident.contact_number,
      resident.birth_date || "",
      resident.civil_status,
      resident.verification_status,
    ]);

    const csvContent = [headers, ...csvData]
      .map((row) => row.map((field) => `"${field}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `residents-${barangay?.name || "barangay"}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href={`/municipality/barangays/${params.id}`}
        className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 mb-6"
      >
        ← Back to Barangay Details
      </Link>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Residents of {barangay?.name}
            </h1>
            <p className="text-gray-600 mt-2">
              Total {residents.length} residents
            </p>
          </div>
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search residents by name, ID, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Residents List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            All Residents ({filteredResidents.length})
          </h3>
        </div>
        <div className="p-6">
          {filteredResidents.length > 0 ? (
            <div className="space-y-4">
              {filteredResidents.map((resident) => (
                <div
                  key={resident.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {resident.first_name} {resident.middle_name}{" "}
                      {resident.last_name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {resident.resident_unique_id} • {resident.email} •{" "}
                      {resident.contact_number}
                    </p>
                    <p className="text-sm text-gray-500">
                      {resident.birth_date
                        ? new Date(resident.birth_date).toLocaleDateString()
                        : "N/A"}{" "}
                      • {resident.civil_status} • {resident.gender}
                    </p>
                  </div>
                  <div className="text-right space-y-2">
                    <p
                      className={`text-sm font-medium ${
                        resident.verification_status === "Verified"
                          ? "text-green-600"
                          : resident.verification_status === "Pending"
                          ? "text-yellow-600"
                          : "text-red-600"
                      }`}
                    >
                      {resident.verification_status}
                    </p>
                    <Link
                      href={`/municipality/residents/${resident.id}`}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      View Full Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {searchTerm
                  ? "No residents found matching your search."
                  : "No residents found."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
