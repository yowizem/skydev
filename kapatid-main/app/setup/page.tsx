import { createClient } from "@/utils/supabase/server";
import SetupResidentsForm from "@/components/SetupResidentForm";

export default async function SetupResidentsPage() {
  const supabase = await createClient();

  // Get all residents
  const { data: residents } = await supabase
    .from("residents")
    .select(
      `
      *,
      barangays (
        name
      )
    `
    )
    .limit(20);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Setup Resident Accounts
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Create Auth accounts for seeded residents
          </p>
        </div>
        <SetupResidentsForm residents={residents || []} />
      </div>
    </div>
  );
}
