import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";

interface PageProps {
  params: {
    id: string;
  };
}

export default async function BarangayDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: barangay } = await supabase
    .from("barangays")
    .select("*")
    .eq("id", id)
    .single();

  if (!barangay) {
    notFound();
  }

  const { data: residents } = await supabase
    .from("residents")
    .select("*")
    .eq("barangay_id", params.id)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/municipality"
        className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 mb-6"
      >
        ← Back to Dashboard
      </Link>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {barangay.name}
            </h1>
            <p className="text-gray-600 mt-2">{barangay.email}</p>
            <p className="text-sm text-gray-500 mt-1">
              Created on {new Date(barangay.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Total Residents</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {residents?.length || 0}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Male Residents</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {residents?.filter((r) => r.gender === "Male").length || 0}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Female Residents</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {residents?.filter((r) => r.gender === "Female").length || 0}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <p className="text-sm font-medium text-gray-600">Verified</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {residents?.filter((r) => r.verification_status === "Verified")
              .length || 0}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-gray-900">
            Recent Residents
          </h3>
          <Link
            href={`/municipality/barangays/${barangay.id}/residents`}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm"
          >
            View All Residents
          </Link>
        </div>
        <div className="p-6">
          {residents && residents.length > 0 ? (
            <div className="space-y-4">
              {residents.slice(0, 5).map((resident) => (
                <div
                  key={resident.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {resident.first_name} {resident.middle_name}{" "}
                      {resident.last_name}
                    </p>
                    <p className="text-sm text-gray-500">
                      ID: {resident.resident_unique_id} • {resident.email}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 capitalize">
                      {resident.gender}
                    </p>
                    <Link
                      href={`/municipality/residents/${resident.id}`}
                      className="text-blue-600 hover:text-blue-700 text-sm"
                    >
                      View Full Info
                    </Link>
                  </div>
                </div>
              ))}
              {residents.length > 5 && (
                <div className="text-center pt-4">
                  <Link
                    href={`/municipality/barangays/${barangay.id}/residents`}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    View all {residents.length} residents
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No residents registered yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
