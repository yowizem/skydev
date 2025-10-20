import { createClient } from "./server"; // server-side client

// Get all barangays with their residents for a specific municipality
export async function getMunicipalityData(municipalityId: string) {
  const supabase = await createClient(); // await the async client

  const { data, error } = await supabase
    .from("barangays")
    .select(
      `
      id,
      name,
      email,
      residents (
        id,
        resident_unique_id,
        first_name,
        gender,
        email
      )
    `
    )
    .eq("municipality_id", municipalityId)
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching municipality data:", error);
    return [];
  }

  return data;
}

// Create a new barangay under the municipality
export async function createBarangay(
  municipalityId: string,
  name: string,
  email: string
) {
  const supabase = await createClient(); // await the async client

  const { data, error } = await supabase
    .from("barangays")
    .insert([{ municipality_id: municipalityId, name, email }])
    .select();

  if (error) {
    console.error("Error creating barangay:", error);
    return null;
  }

  return data?.[0] || null;
}
