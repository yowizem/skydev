import Link from "next/link";
import { BarangayStats } from "@/components/barangay/BarangayStats";
import { ResidentsTable } from "@/components/barangay/ResidentsTable";
import { ServiceRequestsOverview } from "@/components/barangay/ServiceRequestsOverview";
import NotFound from "../not-found";
import { getUser } from "@/utils/get_user";
import { fetchBarangayResidents } from "@/utils/fetch_barangay_residents";
import { RecentConcernsOverview } from "@/components/barangay/RecentConcernsOverview";

export default async function BarangayDashboard() {
  const user = await getUser();

  if (!user?.email) {
    return <NotFound />;
  }

  const result = await fetchBarangayResidents(user.email);

  if (!result) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Barangay data not found</p>
      </div>
    );
  }

  const { barangay, residents } = result;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">
          Welcome, Barangay {barangay.name}
        </h2>
        <p className="text-gray-600 mt-2">
          Manage your residents, service requests, and barangay information
        </p>
      </div>

      <BarangayStats barangayId={barangay.id} />

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Residents Section */}
          <div>
            <div className="mb-6 flex justify-between items-center">
              <h3 className="text-xl font-semibold text-gray-900">Residents</h3>
              <Link
                href="/barangay/residents/create"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Add New Resident
              </Link>
            </div>
            <ResidentsTable residents={residents} />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <ServiceRequestsOverview />
          <RecentConcernsOverview />

          {/* Quick Stats Card */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Stats
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Residents</span>
                <span className="font-semibold">{residents.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Verified</span>
                <span className="font-semibold text-green-600">
                  {
                    residents.filter(
                      (r) => r.verification_status === "Verified"
                    ).length
                  }
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Pending</span>
                <span className="font-semibold text-yellow-600">
                  {
                    residents.filter((r) => r.verification_status === "Pending")
                      .length
                  }
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">
              Quick Actions
            </h3>
            <div className="space-y-2">
              <Link
                href="/barangay/requests"
                className="block w-full text-center px-4 py-2 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors"
              >
                Manage Requests
              </Link>
              <Link
                href="/barangay/residents/create"
                className="block w-full text-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
              >
                Add Resident
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
