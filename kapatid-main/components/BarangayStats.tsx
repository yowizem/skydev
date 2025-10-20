import { createClient } from "@/utils/supabase/server";

interface BarangayStatsProps {
  municipalityId: string;
}

export async function BarangayStats({ municipalityId }: BarangayStatsProps) {
  const supabase = await createClient();

  // Get total barangays count
  const { count: barangaysCount } = await supabase
    .from("barangays")
    .select("*", { count: "exact", head: true })
    .eq("municipality_id", municipalityId);

  // Get total residents count across all barangays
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

  // Get residents by verification status
  const { data: verificationData } = await supabase
    .from("residents")
    .select("verification_status")
    .in("barangay_id", barangayIdArray);

  const maleCount = genderData?.filter((r) => r.gender === "Male").length || 0;
  const femaleCount =
    genderData?.filter((r) => r.gender === "Female").length || 0;

  // Calculate verification stats
  const pendingCount =
    verificationData?.filter((r) => r.verification_status === "Pending")
      .length || 0;
  const verifiedCount =
    verificationData?.filter((r) => r.verification_status === "Verified")
      .length || 0;
  const rejectedCount =
    verificationData?.filter((r) => r.verification_status === "Rejected")
      .length || 0;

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
      description: "Total male population",
    },
    {
      name: "Female Residents",
      value: femaleCount,
      description: "Total female population",
    },
    {
      name: "Pending Verification",
      value: pendingCount,
      description: "Awaiting approval",
      highlight: pendingCount > 0,
    },
    {
      name: "Verified Residents",
      value: verifiedCount,
      description: "Approved residents",
    },
    {
      name: "Rejected Applications",
      value: rejectedCount,
      description: "Not approved",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.slice(0, 4).map((stat) => (
          <div
            key={stat.name}
            className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"
          >
            <p className="text-sm font-medium text-gray-600">{stat.name}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {stat.value}
            </p>
            <p className="text-sm text-gray-500 mt-1">{stat.description}</p>
          </div>
        ))}
      </div>

      {/* Verification Status Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Verification Status
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.slice(4).map((stat) => (
            <div
              key={stat.name}
              className={`p-4 rounded-lg border ${
                stat.highlight
                  ? "bg-yellow-50 border-yellow-200"
                  : "bg-gray-50 border-gray-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.name}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {stat.description}
                  </p>
                </div>
                {stat.highlight && (
                  <div className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
                    Action Required
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pending Residents List */}
      {pendingCount > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Pending Verification Residents
            </h3>
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
              {pendingCount} waiting approval
            </span>
          </div>

          <PendingResidentsList barangayIds={barangayIdArray} />
        </div>
      )}
    </div>
  );
}

// Pending Residents List Component
async function PendingResidentsList({
  barangayIds,
}: {
  barangayIds: string[];
}) {
  const supabase = await createClient();

  // Get pending residents with their barangay names
  const { data: pendingResidents, error } = await supabase
    .from("residents")
    .select(
      `
      id,
      first_name,
      last_name,
      middle_name,
      email,
      contact_number,
      created_at,
      barangays (
        name
      )
    `
    )
    .in("barangay_id", barangayIds)
    .eq("verification_status", "Pending")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching pending residents:", error);
    return (
      <div className="text-center py-4">
        <p className="text-red-600">Error loading pending residents</p>
      </div>
    );
  }

  if (!pendingResidents || pendingResidents.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-gray-500">No pending residents for verification</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Barangay
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Contact
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Registered Date
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {pendingResidents.map((resident) => (
            <tr key={resident.id} className="hover:bg-gray-50">
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {resident.first_name} {resident.middle_name}{" "}
                  {resident.last_name}
                </div>
                <div className="text-sm text-gray-500">{resident.email}</div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {(resident.barangays as any)?.name || "N/A"}
                </div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">
                  {resident.contact_number || "Not provided"}
                </div>
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(resident.created_at).toLocaleDateString()}
              </td>
              <td className="px-4 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                <VerifyButton residentId={resident.id} />
                <RejectButton residentId={resident.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Verify Button Component
function VerifyButton({ residentId }: { residentId: string }) {
  const verifyResident = async () => {
    "use server";

    const supabase = await createClient();

    try {
      const { error } = await supabase
        .from("residents")
        .update({
          verification_status: "Verified",
          verified_at: new Date().toISOString(),
        })
        .eq("id", residentId);

      if (error) {
        console.error("Error verifying resident:", error);
        throw error;
      }

      // Refresh the page to show updated data
      // In a real app, you might want to use revalidatePath or redirect
      window.location.reload();
    } catch (error) {
      console.error("Failed to verify resident:", error);
    }
  };

  return (
    <form action={verifyResident}>
      <button
        type="submit"
        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
      >
        Approve
      </button>
    </form>
  );
}

// Reject Button Component
function RejectButton({ residentId }: { residentId: string }) {
  const rejectResident = async (formData: FormData) => {
    "use server";

    const supabase = await createClient();
    const adminNotes = formData.get("adminNotes") as string;

    try {
      const { error } = await supabase
        .from("residents")
        .update({
          verification_status: "Rejected",
          verified_at: new Date().toISOString(),
          admin_notes: adminNotes,
        })
        .eq("id", residentId);

      if (error) {
        console.error("Error rejecting resident:", error);
        throw error;
      }

      // Refresh the page to show updated data
      window.location.reload();
    } catch (error) {
      console.error("Failed to reject resident:", error);
    }
  };

  return (
    <form action={rejectResident} className="inline">
      <input type="hidden" name="residentId" value={residentId} />
      <button
        type="button"
        onClick={() => {
          const notes = prompt("Enter reason for rejection (optional):");
          if (notes !== null) {
            const form = document.createElement("form");
            form.action = rejectResident as any;
            form.method = "post";

            const input = document.createElement("input");
            input.type = "hidden";
            input.name = "adminNotes";
            input.value = notes;
            form.appendChild(input);

            document.body.appendChild(form);
            form.submit();
          }
        }}
        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
      >
        Reject
      </button>
    </form>
  );
}
