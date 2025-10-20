"use server";

import { createClient } from "@supabase/supabase-js";
import { uploadFile } from "@/utils/upload";
import { revalidatePath } from "next/cache";

export async function createBarangay(formData: FormData) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!
  );

  try {
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;
    const logoFile = formData.get("logo") as File | null;

    // Validate form data
    const errors: Record<string, string> = {};

    if (!name?.trim()) {
      errors.name = "Barangay name is required";
    }

    if (!email?.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = "Email is invalid";
    }

    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    // Validate logo file if provided
    if (logoFile && logoFile.size > 0) {
      if (!logoFile.type.startsWith("image/")) {
        errors.logo = "Please select an image file";
      } else if (logoFile.size > 2 * 1024 * 1024) {
        errors.logo = "Image must be less than 2MB";
      }
    }

    if (Object.keys(errors).length > 0) {
      return { success: false, errors, message: "Validation failed" };
    }

    // Get the municipality ID
    const { data: municipalities, error: municipalityError } = await supabase
      .from("municipality")
      .select("id")
      .limit(1);

    if (municipalityError) throw municipalityError;

    const municipalityId = municipalities?.[0]?.id;

    if (!municipalityId) {
      return {
        success: false,
        message: "No municipality found. Please contact administrator.",
      };
    }

    // Check if barangay email already exists
    const { data: existingBarangay } = await supabase
      .from("barangays")
      .select("id")
      .eq("email", email.trim())
      .maybeSingle();

    if (existingBarangay) {
      return {
        success: false,
        message: "A barangay with this email already exists",
      };
    }

    let logoUrl = null;

    // Upload logo if provided
    if (logoFile && logoFile.size > 0) {
      logoUrl = await uploadFile(
        "barangay-logos",
        logoFile,
        name.toLowerCase().replace(/\s+/g, "-")
      );
      if (!logoUrl) {
        return {
          success: false,
          message: "Failed to upload logo. Please try again.",
        };
      }
    }

    // Create the user in Supabase Auth
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email_confirm: true,
        email: email.trim(),
        password: password,
        user_metadata: {
          role: "barangay_admin",
          user_type: "barangay",
          barangay_name: name.trim(),
        },
      });

    if (authError) {
      if (authError.message.includes("already registered")) {
        return {
          success: false,
          message:
            "This email is already registered. Please use a different email.",
        };
      }
      throw authError;
    }

    if (!authData.user) {
      return {
        success: false,
        message: "Failed to create user account",
      };
    }

    // Create the barangay record
    const { error: insertError } = await supabase.from("barangays").insert([
      {
        name: name.trim(),
        email: email.trim(),
        municipality_id: municipalityId,
        logo_url: logoUrl,
        role: "barangay_admin",
      },
    ]);

    if (insertError) {
      // If barangay creation fails, clean up the auth user
      await supabase.auth.admin.deleteUser(authData.user.id);
      throw insertError;
    }

    // Revalidate the municipality path
    revalidatePath("/municipality");

    return {
      success: true,
      message: "Barangay created successfully",
    };
  } catch (error: any) {
    console.error("Error creating barangay:", error);
    return {
      success: false,
      message: error.message || "Error creating barangay. Please try again.",
    };
  }
}
