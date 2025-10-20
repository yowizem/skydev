import { createClient } from "@/utils/supabase/server";

export async function getUserRole() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, role: null, userData: null };
  }

  // Check municipality table
  const { data: municipality } = await supabase
    .from("municipality")
    .select("id, name, role")
    .eq("email", user.email)
    .maybeSingle();

  if (municipality) {
    return {
      user,
      role: municipality.role || "municipality_admin",
      userData: municipality,
    };
  }

  // Check barangays table
  const { data: barangay } = await supabase
    .from("barangays")
    .select("id, name, role")
    .eq("email", user.email)
    .maybeSingle();

  if (barangay) {
    return {
      user,
      role: barangay.role || "barangay_admin",
      userData: barangay,
    };
  }

  // Check residents table
  const { data: resident } = await supabase
    .from("residents")
    .select("*")
    .eq("email", user.email)
    .maybeSingle();

  if (resident) {
    return {
      user: resident,
      role: resident.role || "resident",
      userData: resident,
    };
  }

  return { user: null, role: "unknown", userData: null };
}
