"use client";

import { Download, FileText, BarChart3, Users } from "lucide-react";
import Link from "next/link";

export function QuickActions() {
  const handleExportData = async (type: string) => {
    // Simulate export functionality
    alert(`Exporting ${type} data...`);
    // In real implementation, this would generate and download CSV/PDF
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">
        Quick Actions
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/municipality/barangays/create"
          className="flex items-center gap-2 p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
        >
          <Users className="w-4 h-4" />
          <span className="text-sm font-medium">Add Barangay</span>
        </Link>

        <button
          onClick={() => handleExportData("residents")}
          className="flex items-center gap-2 p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span className="text-sm font-medium">Export Data</span>
        </button>

        <Link
          href="/municipality/analytics"
          className="flex items-center gap-2 p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
        >
          <BarChart3 className="w-4 h-4" />
          <span className="text-sm font-medium">Analytics</span>
        </Link>

        <button
          onClick={() => handleExportData("reports")}
          className="flex items-center gap-2 p-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors"
        >
          <FileText className="w-4 h-4" />
          <span className="text-sm font-medium">Reports</span>
        </button>
      </div>
    </div>
  );
}
