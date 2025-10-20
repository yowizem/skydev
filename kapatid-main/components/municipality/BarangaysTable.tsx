"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

interface Barangay {
  id: string;
  name: string;
  email: string;
  created_at: string;
  residents: { id: string }[];
}

interface BarangaysTableProps {
  barangays: Barangay[];
}

export function BarangaysTable({ barangays }: BarangaysTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredBarangays = useMemo(() => {
    if (!searchTerm) return barangays;

    return barangays.filter(
      (barangay) =>
        barangay.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        barangay.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [barangays, searchTerm]);

  if (!barangays?.length) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <p className="text-gray-500">No barangays found.</p>
        <Link
          href="/municipality/barangays/create"
          className="inline-block mt-4 text-blue-600 hover:text-blue-700"
        >
          Add your first barangay
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      {/* Search Bar */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search barangays by name or email..."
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
      </div>

      {/* Table */}
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Barangay Name
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Total Residents
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Created Date
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filteredBarangays.map((barangay) => (
            <tr key={barangay.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {barangay.name}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">{barangay.email}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {barangay.residents?.length || 0}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(barangay.created_at).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                <Link
                  href={`/municipality/barangays/${barangay.id}`}
                  className="text-blue-600 hover:text-blue-900 transition-colors"
                >
                  View Details
                </Link>
                <Link
                  href={`/municipality/barangays/${barangay.id}/residents`}
                  className="text-green-600 hover:text-green-900 transition-colors"
                >
                  View Residents
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* No results message */}
      {filteredBarangays.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">
            No barangays found matching your search.
          </p>
        </div>
      )}
    </div>
  );
}
