"use server";

import { createClient } from "@supabase/supabase-js";

// Initialize Supabase admin client with service role key
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export type ResidentFormData = {
  // Personal Information
  first_name: string;
  middle_name: string;
  last_name: string;
  suffix: string;
  birth_date: string;
  gender: string;
  civil_status: string;

  // Contact Information
  address: string;
  birth_place: string;
  residence_since: string;
  contact_number: string;
  email: string;

  // Additional Information
  blood_type: string;
  nationality: string;
  is_voter: boolean;
  occupation: string;

  // Account Information
  password: string;
  confirmPassword: string;

  // Barangay Information
  barangay_id: string;
};

export async function registerResident(formData: ResidentFormData) {
  try {
    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      return {
        success: false,
        error: "Passwords do not match",
      };
    }

    // 1. Create auath user using admin client (bypasses email confirmation)
    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email: formData.email,
        password: formData.password,
        email_confirm: true,
        user_metadata: {
          first_name: formData.first_name,
          last_name: formData.last_name,
          user_type: "resident",
        },
      });

    if (authError) {
      console.error("Auth error:", authError);
      return {
        success: false,
        error: `Authentication failed: ${authError.message}`,
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: "User creation failed",
      };
    }

    // Generate ID number
    const id_number = generateIdNumber();

    // 2. Create resident record
    const residentData = {
      barangay_id: formData.barangay_id,
      resident_unique_id: id_number,
      first_name: formData.first_name,
      middle_name: formData.middle_name,
      last_name: formData.last_name,
      suffix: formData.suffix,
      birth_date: formData.birth_date,
      gender: formData.gender,
      civil_status: formData.civil_status,
      address: formData.address,
      birth_place: formData.birth_place,
      residence_since: formData.residence_since,
      contact_number: formData.contact_number,
      email: formData.email,
      blood_type: formData.blood_type,
      nationality: formData.nationality,
      is_voter: formData.is_voter,
      occupation: formData.occupation,
      verification_status: "Pending",
    };

    const { data: resident, error: residentError } = await supabaseAdmin
      .from("residents")
      .insert(residentData)
      .select()
      .single();

    if (residentError) {
      // Clean up: delete the auth user if resident creation fails
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      return {
        success: false,
        error: `Resident creation failed: ${residentError.message}`,
      };
    }

    return {
      success: true,
      data: {
        residentId: resident.id,
        idNumber: resident.id_number,
        fullName: `${formData.first_name} ${formData.last_name}`,
        email: formData.email,
      },
    };
  } catch (error: any) {
    console.error("Registration error:", error);
    return {
      success: false,
      error: `Registration failed: ${error.message}`,
    };
  }
}

export async function getBarangays() {
  try {
    const { data, error } = await supabaseAdmin
      .from("barangays")
      .select("id, name")
      .order("name");

    if (error) {
      throw error;
    }

    return { data, error: null };
  } catch (error: any) {
    return { data: null, error: error.message };
  }
}

function generateIdNumber(): string {
  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 1000);
  return `BRGY-${timestamp}-${random}`;
}
