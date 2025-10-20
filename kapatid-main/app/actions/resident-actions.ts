"use server";

import { createClient } from "@supabase/supabase-js";
import { uploadFile } from "@/utils/upload";
import { revalidatePath } from "next/cache";

export async function createResident(formData: FormData, userEmail?: string) {
  console.log("🚀 createResident action called");
  console.log("📧 User email provided:", userEmail);

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!
  );

  try {
    // Extract all form fields
    const first_name = formData.get("first_name") as string;
    const middle_name = formData.get("middle_name") as string;
    const last_name = formData.get("last_name") as string;
    const suffix = formData.get("suffix") as string;
    const gender = formData.get("gender") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;
    const birth_date = formData.get("birth_date") as string;
    const civil_status = formData.get("civil_status") as string;
    const address = formData.get("address") as string;
    const birth_place = formData.get("birth_place") as string;
    const residence_since = formData.get("residence_since") as string;
    const contact_number = formData.get("contact_number") as string;
    const blood_type = formData.get("blood_type") as string;
    const nationality = formData.get("nationality") as string;
    const is_voter = formData.get("is_voter") as string;
    const occupation = formData.get("occupation") as string;
    const profilePicture = formData.get("profilePicture") as File;

    console.log("📝 Form data received:", {
      first_name,
      middle_name,
      last_name,
      suffix,
      gender,
      email,
      birth_date,
      civil_status,
      address,
      birth_place,
      residence_since,
      contact_number,
      blood_type,
      nationality,
      is_voter,
      occupation,
      password_length: password?.length,
      confirmPassword_length: confirmPassword?.length,
      profilePicture: profilePicture
        ? {
            name: profilePicture.name,
            size: profilePicture.size,
            type: profilePicture.type,
          }
        : "No file",
    });

    // Validate required form data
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

    if (!birth_date) {
      errors.birth_date = "Birth date is required";
    }

    if (!civil_status) {
      errors.civil_status = "Civil status is required";
    }

    if (!address?.trim()) {
      errors.address = "Address is required";
    }

    if (!contact_number?.trim()) {
      errors.contact_number = "Contact number is required";
    }

    if (!password) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (password !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    if (Object.keys(errors).length > 0) {
      console.log("❌ Validation errors:", errors);
      return { success: false, errors, message: "Validation failed" };
    }

    // Get current user's barangay - use provided email or try to get from auth
    let barangayEmail = userEmail;

    // If no email provided, try to get from auth
    if (!barangayEmail) {
      console.log("🔍 No email provided, trying to get from auth...");
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user?.email) {
        console.log("❌ Could not get user from auth:", userError);
        return {
          success: false,
          message: "User not found. Please log in again.",
        };
      }

      barangayEmail = user.email;
      console.log("✅ Got email from auth:", barangayEmail);
    }

    console.log("🏠 Looking for barangay with email:", barangayEmail);

    const { data: barangay, error: barangayError } = await supabase
      .from("barangays")
      .select("id, name")
      .eq("email", barangayEmail)
      .single();

    console.log("🔍 Barangay query result:", { barangay, barangayError });

    if (barangayError || !barangay) {
      console.log("❌ Barangay error:", barangayError);
      return {
        success: false,
        message:
          "Barangay not found. Please make sure you're logged in as a barangay admin.",
      };
    }

    console.log("✅ Barangay found:", barangay);

    // Check if email already exists
    const { data: existingResident } = await supabase
      .from("residents")
      .select("id")
      .eq("email", email.trim())
      .maybeSingle();

    if (existingResident) {
      console.log("❌ Email already exists");
      return {
        success: false,
        message: "A resident with this email already exists",
      };
    }

    let profilePictureUrl = null;

    // Upload profile picture if provided
    if (profilePicture && profilePicture.size > 0) {
      console.log("📤 Uploading profile picture...");
      try {
        profilePictureUrl = await uploadFile(
          "resident-photos",
          profilePicture,
          `${first_name.toLowerCase()}-${last_name.toLowerCase()}`.replace(
            /\s+/g,
            "-"
          )
        );
        console.log("✅ Profile picture uploaded:", profilePictureUrl);

        if (!profilePictureUrl) {
          return {
            success: false,
            message: "Failed to upload profile picture. Please try again.",
          };
        }
      } catch (uploadError) {
        console.log("❌ Upload error:", uploadError);
        return {
          success: false,
          message: "Failed to upload profile picture. Please try again.",
        };
      }
    }

    // Generate resident ID
    const generateResidentId = () => {
      const timestamp = Date.now().toString().slice(-6);
      const random = Math.random().toString(36).substring(2, 5).toUpperCase();
      return `RES-${timestamp}-${random}`;
    };

    const residentId = generateResidentId();
    console.log("🆔 Generated resident ID:", residentId);

    // Create the resident in Supabase Auth
    console.log("👤 Creating auth user...");
    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email: email.trim(),
        password: password,
        email_confirm: true,
        user_metadata: {
          role: "resident",
          user_type: "resident",
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          barangay_name: barangay.name,
        },
      });

    if (authError) {
      console.log("❌ Auth error:", authError);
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
      console.log("❌ No auth user created");
      return {
        success: false,
        message: "Failed to create resident auth account",
      };
    }

    console.log("✅ Auth user created:", authData.user.id);

    // Create the resident record with all fields
    console.log("💾 Creating resident record...");
    const residentData = {
      first_name: first_name.trim(),
      middle_name: middle_name?.trim() || null,
      last_name: last_name.trim(),
      suffix: suffix?.trim() || null,
      gender: gender,
      email: email.trim(),
      birth_date: birth_date,
      civil_status: civil_status,
      address: address.trim(),
      birth_place: birth_place?.trim() || null,
      residence_since: residence_since || null,
      contact_number: contact_number.trim(),
      blood_type: blood_type || null,
      nationality: nationality?.trim() || "Filipino",
      is_voter: is_voter === "true",
      occupation: occupation?.trim() || null,
      resident_unique_id: residentId,
      barangay_id: barangay.id,
      profile_picture_url: profilePictureUrl,
      role: "resident",
      verification_status: "Pending", // Default verification status
    };

    console.log("📊 Resident data to insert:", residentData);

    const { data: insertedResident, error: insertError } = await supabase
      .from("residents")
      .insert([residentData])
      .select()
      .single();

    if (insertError) {
      console.log("❌ Insert error:", insertError);
      // Clean up auth user if resident creation fails
      await supabase.auth.admin.deleteUser(authData.user.id);
      throw insertError;
    }

    console.log("✅ Resident created:", insertedResident);

    // Revalidate the barangay path
    revalidatePath("/barangay");

    return {
      success: true,
      message: "Resident created successfully!",
      resident: insertedResident,
    };
  } catch (error: any) {
    console.error("💥 Error creating resident:", error);
    return {
      success: false,
      message: error.message || "Error creating resident. Please try again.",
    };
  }
}
