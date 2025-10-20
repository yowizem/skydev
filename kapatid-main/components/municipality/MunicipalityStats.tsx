import { createClient } from "@/utils/supabase/server";

interface MunicipalityStatsProps {
  municipalityId: string;
}

export async function MunicipalityStats({
  municipalityId,
}: MunicipalityStatsProps) {
  const supabase = await createClient();

  // Get total barangays count
  const { count: barangaysCount } = await supabase
    .from("barangays")
    .select("*", { count: "exact", head: true })
    .eq("municipality_id", municipalityId);

  // Get total residents count
  const { data: barangayIds } = await supabase
    .from("barangays")
    .select("id")
    .eq("municipality_id", municipalityId);

  const barangayIdArray = barangayIds?.map((b) => b.id) || [];

  const { count: residentsCount } = await supabase
    .from("residents")
    .select("*", { count: "exact", head: true })
    .in("barangay_id", barangayIdArray);

  // Get residents by gender
  const { data: genderData } = await supabase
    .from("residents")
    .select("gender")
    .in("barangay_id", barangayIdArray);

  const maleCount = genderData?.filter((r) => r.gender === "Male").length || 0;
  const femaleCount =
    genderData?.filter((r) => r.gender === "Female").length || 0;

  const stats = [
    {
      name: "Total Barangays",
      value: barangaysCount || 0,
      description: "Registered barangays",
    },
    {
      name: "Total Residents",
      value: residentsCount || 0,
      description: "Across all barangays",
    },
    {
      name: "Male Residents",
      value: maleCount,
      description: `${((maleCount / (residentsCount || 1)) * 100).toFixed(
        1
      )}% of total`,
    },
    {
      name: "Female Residents",
      value: femaleCount,
      description: `${((femaleCount / (residentsCount || 1)) * 100).toFixed(
        1
      )}% of total`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat) => (
        <div
          key={stat.name}
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"
        >
          <p className="text-sm font-medium text-gray-600">{stat.name}</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
          <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
        </div>
      ))}
    </div>
  );
}
