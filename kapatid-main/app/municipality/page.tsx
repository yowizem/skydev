import { BarangaysTable } from "@/components/municipality/BarangaysTable";
import { MunicipalityStats } from "@/components/municipality/MunicipalityStats";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";

export default async function MunicipalityDashboard() {
  const supabase = await createClient();

  const { data: municipalities } = await supabase
    .from("municipality")
    .select("*")
    .limit(1);

  const municipality = municipalities?.[0];

  if (!municipality) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <p>No municipality data found.</p>
        </div>
      </div>
    );
  }

  const { data: barangays } = await supabase
    .from("barangays")
    .select(
      `
      *,
      residents (
        id
      )
    `
    )
    .eq("municipality_id", municipality.id)
    .order("created_at", { ascending: false });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">
          {municipality.name} Municipality
        </h2>
        <p className="text-gray-600 mt-2">Administration Dashboard</p>
      </div>

      <MunicipalityStats municipalityId={municipality.id} />

      <div className="mb-8 flex justify-between items-center">
        <h3 className="text-xl font-semibold text-gray-900">Barangays</h3>
        <Link
          href="/municipality/barangays/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Add New Barangay
        </Link>
      </div>

      <BarangaysTable barangays={barangays || []} />
    </div>
  );
}
