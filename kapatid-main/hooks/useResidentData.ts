// hooks/useResidentData.ts
"use client";
import { UserData } from "@/types";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";

export const useResidentData = (residentId?: string) => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResidentData = async () => {
      try {
        setLoading(true);
        const supabase = await createClient();

        // Get the current user
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          throw new Error("No user logged in");
        }
        // Fetch resident data
        const { data: resident, error: residentError } = await supabase
          .from("residents")
          .select("*")
          .eq("email", user.email)
          .single();
        console.log("user", user);

        // 44fb4e3f-be9c-4ce1-adec-52dc54fc200e

        // 4e0b7a96-bdaf-4fc5-b9c3-96e5c06308a1
        if (residentError) throw residentError;

        if (resident) {
          // Transform the resident data to match your UserData interface
          const transformedData: UserData = {
            idNumber: resident.resident_unique_id || "N/A",
            profilePic:
              resident.profile_picture_url || "/profile-pic/resident-pic.png",
            lastName: resident.last_name || "N/A",
            firstName: resident.first_name || "N/A",
            middleName: resident.middle_name || "N/A",
            birthDate: resident.birth_date
              ? new Date(resident.birth_date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : "N/A",
            address: resident.address || "N/A",
            gender: resident.gender || "N/A",
            civilStatus: resident.civil_status || "N/A",
            birthPlace: resident.birth_place || "N/A",
            issueDate: resident.created_at
              ? new Date(resident.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : "N/A",
            bloodType: resident.blood_type || "N/A",
            nationality: resident.nationality || "Filipino",
          };

          setUserData(transformedData);
        }
      } catch (err) {
        console.error("Error fetching resident data:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchResidentData();
  }, [residentId]);

  return { userData, loading, error };
};
