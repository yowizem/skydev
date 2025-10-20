"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

interface Resident {
  id: string;
  resident_unique_id: string;
  first_name: string;
  email: string;
  barangays: {
    name: string;
  };
}

interface SetupResidentsFormProps {
  residents: Resident[];
}

export default function SetupResidentsForm({
  residents,
}: SetupResidentsFormProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [createdAccounts, setCreatedAccounts] = useState<string[]>([]);
  const supabase = createClient();

  const setupResidentAccounts = async () => {
    setLoading(true);
    setMessage("Setting up resident accounts...");

    try {
      let created = 0;
      let errors = 0;
      const newCreatedAccounts: string[] = [];

      for (const resident of residents) {
        const { error } = await supabase.auth.signUp({
          email: resident.email,
          password: "resident123", // Default password
          options: {
            data: {
              role: "resident",
              user_type: "resident",
              resident_id: resident.id,
              first_name: resident.first_name,
            },
          },
        });

        if (error) {
          if (!error.message.includes("already registered")) {
            errors++;
            console.error(`Error creating auth for ${resident.email}:`, error);
          }
        } else {
          created++;
          newCreatedAccounts.push(resident.email);
        }
      }

      setCreatedAccounts(newCreatedAccounts);
      setMessage(
        `Successfully created ${created} resident accounts. ${errors} errors.`
      );
    } catch (error: any) {
      setMessage("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <button
        onClick={setupResidentAccounts}
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {loading
          ? "Setting up resident accounts..."
          : "Setup All Resident Accounts"}
      </button>

      {message && (
        <div className="p-4 bg-gray-100 rounded-md">
          <p className="text-sm">{message}</p>
        </div>
      )}

      {/* Residents List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Seeded Residents</h3>
        </div>
        <div className="max-h-96 overflow-y-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Barangay
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {residents.map((resident) => (
                <tr key={resident.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {resident.first_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {resident.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {resident.barangays.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {createdAccounts.includes(resident.email) ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Account Created
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
        <h3 className="text-sm font-medium text-yellow-800">
          Default Password for Residents:
        </h3>
        <p className="text-sm text-yellow-700 mt-1">resident123</p>
        <p className="text-sm text-yellow-700 mt-2">
          Residents should change their password after first login.
        </p>
      </div>
    </div>
  );
}
