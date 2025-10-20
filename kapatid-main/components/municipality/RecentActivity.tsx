import { createClient } from "@/utils/supabase/server";
import { UserPlus, Building2 } from "lucide-react";
import Link from "next/link";

interface Barangay {
  id: string;
  name: string;
  residents: any[];
}

interface RecentActivityProps {
  barangays: Barangay[];
}

export async function RecentActivity({ barangays }: RecentActivityProps) {
  const supabase = await createClient();

  // Get recent residents (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: recentResidents } = await supabase
    .from("residents")
    .select(
      `
      id,
      first_name,
      last_name,
      created_at, 
      barangays (
        name
      )
    `
    )
    .gte("created_at", sevenDaysAgo.toISOString())
    .order("created_at", { ascending: false })
    .limit(5);

  // Calculate total new residents this week
  const newResidentsThisWeek = recentResidents?.length || 0;

  return (
    <div className="space-y-6">
      {/* Activity Summary */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Activity Summary
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Building2 className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Total Barangays
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {barangays.length}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded-lg">
                <UserPlus className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  New Residents (7d)
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {newResidentsThisWeek}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Registrations */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Recent Registrations
        </h3>
        <div className="space-y-3">
          {recentResidents && recentResidents.length > 0 ? (
            recentResidents.map((resident) => (
              <div
                key={resident.id}
                className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg hover:bg-gray-50"
              >
                <div className="p-2 bg-blue-50 rounded-full">
                  <UserPlus className="w-3 h-3 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {resident.first_name} {resident.last_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(resident.barangays as any)?.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    {new Date(resident.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500 text-center py-4">
              No recent registrations
            </p>
          )}
        </div>

        {recentResidents && recentResidents.length > 0 && (
          <Link
            href="/municipality/activity"
            className="block text-center text-sm text-blue-600 hover:text-blue-700 mt-4 pt-3 border-t border-gray-100"
          >
            View all activity
          </Link>
        )}
      </div>
    </div>
  );
}
