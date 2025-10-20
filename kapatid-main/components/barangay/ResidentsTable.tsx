"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Resident } from "@/types";

export function ResidentsTable({ residents }: { residents: Resident[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredResidents = useMemo(() => {
    let filtered = residents;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (resident) =>
          resident.first_name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          resident.last_name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          resident.middle_name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          resident.resident_unique_id
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          resident.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          resident.contact_number?.includes(searchTerm)
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(
        (resident) => resident.verification_status === statusFilter
      );
    }

    return filtered;
  }, [residents, searchTerm, statusFilter]);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      Verified: "bg-green-100 text-green-800",
      Pending: "bg-yellow-100 text-yellow-800",
      Rejected: "bg-red-100 text-red-800",
    };

    return (
      statusConfig[status as keyof typeof statusConfig] ||
      "bg-gray-100 text-gray-800"
    );
  };

  const getCivilStatusBadge = (status: string) => {
    const statusConfig = {
      Single: "bg-blue-100 text-blue-800",
      Married: "bg-green-100 text-green-800",
      Widowed: "bg-gray-100 text-gray-800",
      Divorced: "bg-red-100 text-red-800",
      Separated: "bg-orange-100 text-orange-800",
    };

    return (
      statusConfig[status as keyof typeof statusConfig] ||
      "bg-gray-100 text-gray-800"
    );
  };

  if (!residents?.length) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <p className="text-gray-500">No residents found.</p>
        <Link
          href="/barangay/residents/create"
          className="inline-block mt-4 text-blue-600 hover:text-blue-700"
        >
          Add your first resident
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Search and Filter Bar */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search by name, ID, email, or contact number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="Verified">Verified</option>
            <option value="Pending">Pending</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Resident ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Contact
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Civil Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Voter
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Registered Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredResidents.map((resident) => (
              <tr key={resident.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-mono text-gray-900">
                    {resident.resident_unique_id}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-col">
                    <div className="text-sm font-medium text-gray-900">
                      {resident.first_name} {resident.middle_name}{" "}
                      {resident.last_name} {resident.suffix}
                    </div>
                    <div className="text-sm text-gray-500">
                      {resident.email}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {resident.contact_number}
                  </div>
                  <div className="text-sm text-gray-500 capitalize">
                    {resident.gender} •{" "}
                    {resident.birth_date
                      ? new Date(resident.birth_date).toLocaleDateString()
                      : "N/A"}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(
                      resident.verification_status || "Pending"
                    )}`}
                  >
                    {resident.verification_status || "Pending"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCivilStatusBadge(
                      resident.civil_status || "Single"
                    )}`}
                  >
                    {resident.civil_status || "Single"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      resident.is_voter
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {resident.is_voter ? "Yes" : "No"}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(resident.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <Link
                    href={`/barangay/residents/${resident.id}`}
                    className="text-blue-600 hover:text-blue-900 transition-colors"
                  >
                    Modify
                  </Link>
                  <Link
                    href={`/barangay/residents/${resident.id}/view`}
                    className="text-green-600 hover:text-green-900 transition-colors"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* No results message */}
      {filteredResidents.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">
            No residents found matching your search.
          </p>
        </div>
      )}

      {/* Results count */}
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
        <p className="text-sm text-gray-600">
          Showing {filteredResidents.length} of {residents.length} residents
        </p>
      </div>
    </div>
  );
}
