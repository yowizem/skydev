import { createClient } from "@/utils/supabase/server";

interface BarangayStatsProps {
  barangayId: string;
}

export async function BarangayStats({ barangayId }: BarangayStatsProps) {
  const supabase = await createClient();

  // Get total residents count for this barangay
  const { count: residentsCount } = await supabase
    .from("residents")
    .select("*", { count: "exact", head: true })
    .eq("barangay_id", barangayId);

  // Get residents by gender
  const { data: genderData } = await supabase
    .from("residents")
    .select("gender")
    .eq("barangay_id", barangayId);

  const maleCount = genderData?.filter((r) => r.gender === "Male").length || 0;
  const femaleCount =
    genderData?.filter((r) => r.gender === "Female").length || 0;

  // Get residents by civil status
  const { data: civilStatusData } = await supabase
    .from("residents")
    .select("civil_status")
    .eq("barangay_id", barangayId);

  const civilStatusCounts = {
    single:
      civilStatusData?.filter((r) => r.civil_status === "Single").length || 0,
    married:
      civilStatusData?.filter((r) => r.civil_status === "Married").length || 0,
    widowed:
      civilStatusData?.filter((r) => r.civil_status === "Widowed").length || 0,
    divorced:
      civilStatusData?.filter((r) => r.civil_status === "Divorced").length || 0,
    separated:
      civilStatusData?.filter((r) => r.civil_status === "Separated").length ||
      0,
  };

  // Get voters count
  const { count: votersCount } = await supabase
    .from("residents")
    .select("*", { count: "exact", head: true })
    .eq("barangay_id", barangayId)
    .eq("is_voter", true);

  // Get verification status counts
  const { data: verificationData } = await supabase
    .from("residents")
    .select("verification_status")
    .eq("barangay_id", barangayId);

  const verificationCounts = {
    pending:
      verificationData?.filter((r) => r.verification_status === "Pending")
        .length || 0,
    verified:
      verificationData?.filter((r) => r.verification_status === "Verified")
        .length || 0,
    rejected:
      verificationData?.filter((r) => r.verification_status === "Rejected")
        .length || 0,
  };

  const stats = [
    {
      name: "Total Residents",
      value: residentsCount || 0,
      description: "Registered residents",
      color: "bg-blue-50 text-blue-700",
    },
    {
      name: "Male Residents",
      value: maleCount,
      description: `${((maleCount / (residentsCount || 1)) * 100).toFixed(
        1
      )}% of total`,
      color: "bg-blue-50 text-blue-700",
    },
    {
      name: "Female Residents",
      value: femaleCount,
      description: `${((femaleCount / (residentsCount || 1)) * 100).toFixed(
        1
      )}% of total`,
      color: "bg-pink-50 text-pink-700",
    },
    {
      name: "Registered Voters",
      value: votersCount || 0,
      description: `${(
        ((votersCount || 0) / (residentsCount || 1)) *
        100
      ).toFixed(1)}% of residents`,
      color: "bg-green-50 text-green-700",
    },
    {
      name: "Verified Residents",
      value: verificationCounts.verified,
      description: `${(
        (verificationCounts.verified / (residentsCount || 1)) *
        100
      ).toFixed(1)}% verified`,
      color: "bg-green-50 text-green-700",
    },
    {
      name: "Pending Verification",
      value: verificationCounts.pending,
      description: "Awaiting verification",
      color: "bg-yellow-50 text-yellow-700",
    },
    {
      name: "Married Residents",
      value: civilStatusCounts.married,
      description: "Married population",
      color: "bg-purple-50 text-purple-700",
    },
    {
      name: "Single Residents",
      value: civilStatusCounts.single,
      description: "Single population",
      color: "bg-gray-50 text-gray-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat) => (
        <div
          key={stat.name}
          className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.name}</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {stat.value}
              </p>
              <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
            </div>
            <div
              className={`w-12 h-12 rounded-full ${stat.color} flex items-center justify-center`}
            >
              <span className="text-lg font-semibold">
                {stat.value > 999
                  ? `${(stat.value / 1000).toFixed(1)}k`
                  : stat.value}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
