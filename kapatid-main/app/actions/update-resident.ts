"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateResident(residentId: string, formData: FormData) {
  const supabase = await createClient();

  // Extract all form fields
  const first_name = formData.get("first_name") as string;
  const middle_name = formData.get("middle_name") as string;
  const last_name = formData.get("last_name") as string;
  const suffix = formData.get("suffix") as string;
  const gender = formData.get("gender") as string;
  const email = formData.get("email") as string;
  const contact_number = formData.get("contact_number") as string;
  const birth_date = formData.get("birth_date") as string;
  const birth_place = formData.get("birth_place") as string;
  const civil_status = formData.get("civil_status") as string;
  const address = formData.get("address") as string;
  const nationality = formData.get("nationality") as string;
  const residence_since = formData.get("residence_since") as string;
  const blood_type = formData.get("blood_type") as string;
  const occupation = formData.get("occupation") as string;
  const is_voter = formData.get("is_voter") as string;
  const verification_status = formData.get("verification_status") as string;

  console.log("📝 Update form data received:", {
    first_name,
    middle_name,
    last_name,
    suffix,
    gender,
    email,
    contact_number,
    birth_date,
    birth_place,
    civil_status,
    address,
    nationality,
    residence_since,
    blood_type,
    occupation,
    is_voter,
    verification_status,
  });

  // Validatiunnss
  const errors: Record<string, string> = {};

  if (!first_name?.trim()) {
    errors.first_name = "First name is required";
  }

  if (!last_name?.trim()) {
    errors.last_name = "Last name is required";
  }

  if (!gender) {
    errors.gender = "Gender is required";
  }

  if (!email?.trim()) {
    errors.email = "Email is required";
  } else if (!/\S+@\S+\.\S+/.test(email)) {
    errors.email = "Email is invalid";
  }

  if (!contact_number?.trim()) {
    errors.contact_number = "Contact number is required";
  }

  if (!birth_date) {
    errors.birth_date = "Birth date is required";
  }

  if (!civil_status) {
    errors.civil_status = "Civil status is required";
  }

  if (!address?.trim()) {
    errors.address = "Address is required";
  }

  if (Object.keys(errors).length > 0) {
    console.log("❌ Validation errors:", errors);
    return { success: false, errors, message: "Validation failed" };
  }

  try {
    // Prepare update data
    const updateData = {
      first_name: first_name.trim(),
      middle_name: middle_name?.trim() || null,
      last_name: last_name.trim(),
      suffix: suffix?.trim() || null,
      gender,
      email: email.trim().toLowerCase(),
      contact_number: contact_number.trim(),
      birth_date,
      birth_place: birth_place?.trim() || null,
      civil_status,
      address: address.trim(),
      nationality: nationality?.trim() || "Filipino",
      residence_since: residence_since || null,
      blood_type: blood_type || null,
      occupation: occupation?.trim() || null,
      is_voter: is_voter === "true",
      verification_status: verification_status || "Pending",
      updated_at: new Date().toISOString(),
    };

    console.log("💾 Updating resident with data:", updateData);

    // Check if email already exists for other residents
    const { data: existingResident } = await supabase
      .from("residents")
      .select("id")
      .eq("email", email.trim().toLowerCase())
      .neq("id", residentId)
      .maybeSingle();

    if (existingResident) {
      console.log("❌ Email already exists for another resident");
      return {
        success: false,
        message: "This email is already registered to another resident.",
      };
    }

    const { data, error } = await supabase
      .from("residents")
      .update(updateData)
      .eq("id", residentId)
      .select();

    if (error) {
      console.error("❌ Error updating resident:", error);
      return {
        success: false,
        message: error.message || "Failed to update resident",
      };
    }

    console.log("✅ Resident updated successfully:", data);

    // Also update the auth user if needed
    try {
      const { error: authError } = await supabase.auth.admin.updateUserById(
        // You might need to get the auth user ID from the resident record
        // This is optional and depends on your auth setup
        data[0]?.id, // or however you link residents to auth users
        {
          email: email.trim().toLowerCase(),
          user_metadata: {
            first_name: first_name.trim(),
            last_name: last_name.trim(),
          },
        }
      );

      if (authError) {
        console.log(
          "⚠️ Could not update auth user (this might be expected):",
          authError
        );
      } else {
        console.log("✅ Auth user updated successfully");
      }
    } catch (authUpdateError) {
      console.log("⚠️ Auth update skipped or failed:", authUpdateError);
    }

    // Revalidate paths and redirect
    revalidatePath("/barangay");
    revalidatePath(`/barangay/residents/${residentId}`);
    revalidatePath(`/barangay/residents/${residentId}/view`);

    return {
      success: true,
      message: "Resident updated successfully!",
      resident: data[0],
    };
  } catch (error: any) {
    console.error("💥 Unexpected error updating resident:", error);
    return {
      success: false,
      message: error.message || "An unexpected error occurred",
    };
  }
}
