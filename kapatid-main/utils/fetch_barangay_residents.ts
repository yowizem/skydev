import { createClient } from "@/utils/supabase/server";
import { Barangay, Resident } from "@/types";

export async function fetchBarangayResidents(
  userEmail: string
): Promise<{ barangay: Barangay; residents: Resident[] } | null> {
  const supabase = await createClient();

  // Fetch barangay by email
  const { data: barangay, error: barangayError } = await supabase
    .from("barangays")
    .select("*")
    .eq("email", userEmail)
    .single();

  if (barangayError || !barangay) {
    console.error("Error fetching barangay:", barangayError);
    return null;
  }

  // Fetch residents for this barangay
  const { data: residents, error: residentsError } = await supabase
    .from("residents")
    .select("*")
    .eq("barangay_id", barangay.id)

    .order("created_at", { ascending: false });

  if (residentsError || !residents) {
    console.error("Error fetching residents:", residentsError);
    return null;
  }

  return { barangay, residents };
}
