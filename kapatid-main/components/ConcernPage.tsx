"use client";

import { JSX, useState, useEffect } from "react";
import {
  HandHeart,
  PackageSearch,
  HeartPulse,
  FileWarning,
  Volume2,
  MessageSquarePlus,
  MapPin,
} from "lucide-react";
import { submitConcern } from "@/app/actions/concern-actions";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type ConcernType = {
  id: number;
  label: string;
  icon: JSX.Element;
  category: string;
  description: string;
  fields: string[];
};

const CONCERNS: ConcernType[] = [
  {
    id: 1,
    label: "Request Assistance",
    icon: <HandHeart className="w-8 h-8" />,
    category: "Personal Concerns",
    description:
      "Request for financial, medical, or emergency assistance from the barangay",
    fields: ["assistance_type", "reason", "urgency"],
  },
  {
    id: 2,
    label: "Lost & Found",
    icon: <PackageSearch className="w-8 h-8" />,
    category: "Personal Concerns",
    description: "Report lost items or found properties within the barangay",
    fields: ["item_description", "last_seen_location", "date_lost"],
  },
  {
    id: 3,
    label: "Health & Sanitation",
    icon: <HeartPulse className="w-8 h-8" />,
    category: "Community Concerns",
    description:
      "Report health hazards, sanitation issues, or public health concerns",
    fields: ["issue_type", "location", "description"],
  },
  {
    id: 4,
    label: "Report Barangay Issue",
    icon: <FileWarning className="w-8 h-8" />,
    category: "Community Concerns",
    description:
      "Report infrastructure problems, road issues, or public facility concerns",
    fields: ["issue_type", "location", "severity", "description"],
  },
  {
    id: 5,
    label: "Noise Complaint",
    icon: <Volume2 className="w-8 h-8" />,
    category: "Community Concerns",
    description:
      "Report excessive noise disturbances from neighbors or establishments",
    fields: ["noise_source", "time_occurring", "frequency", "description"],
  },
  {
    id: 6,
    label: "Other Concern",
    icon: <MessageSquarePlus className="w-8 h-8" />,
    category: "Other Concerns",
    description:
      "Report any other concerns not covered by the categories above",
    fields: ["title", "description", "urgency"],
  },
];

export default function ConcernPage() {
  const [selectedConcern, setSelectedConcern] = useState<ConcernType | null>(
    null
  );
  const [formData, setFormData] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentResident, setCurrentResident] = useState<any>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("Please log in to submit concerns");
        router.push("/login");
        return;
      }

      const { data: resident } = await supabase
        .from("residents")
        .select("*")
        .eq("email", user.email)
        .single();

      if (!resident) {
        toast.error("Resident profile not found");
        return;
      }

      setCurrentResident(resident);
    } catch (error) {
      console.error("Error checking user:", error);
      toast.error("Error loading user data");
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmitConcern = async () => {
    if (!selectedConcern || !currentResident) return;

    // Validate required fields
    const missingFields = selectedConcern.fields.filter(
      (field) => !formData[field]
    );
    if (missingFields.length > 0) {
      toast.error(`Please fill in: ${missingFields.join(", ")}`);
      return;
    }

    setIsSubmitting(true);

    try {
      const concernData = {
        type: selectedConcern.label,
        title:
          formData.title ||
          `${selectedConcern.label} - ${new Date().toLocaleDateString()}`,
        description: Object.entries(formData)
          .map(([key, value]) => `${key.replace("_", " ")}: ${value}`)
          .join("\n"),
        location: formData.location || "Not specified",
        urgency: formData.urgency || "Medium",
      };

      const result = await submitConcern(currentResident.id, concernData);

      if (result.success) {
        toast.success(result.message);
        setSelectedConcern(null);
        setFormData({});
        router.refresh();
      } else {
        toast.error(result.message || "Failed to submit concern");
      }
    } catch (error) {
      toast.error("An error occurred while submitting your concern");
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = Array.from(
    new Set(CONCERNS.map((concern) => concern.category))
  );

  if (!currentResident) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen  flex flex-col">
      <main className="px-4 pb-24 w-full max-w-6xl mx-auto flex-1 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Report a Concern</h1>
          <p className="text-gray-600 mt-2">
            Let us know about any issues or concerns in our barangay
          </p>
        </div>

        {categories.map((category) => (
          <section key={category} className="mt-8">
            <h2 className="text-lg font-semibold mb-3 text-gray-800">
              {category}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {CONCERNS.filter((c) => c.category === category).map(
                (concern) => (
                  <button
                    key={concern.id}
                    onClick={() => setSelectedConcern(concern)}
                    className="flex flex-col items-center justify-center bg-white rounded-2xl shadow-md p-6 hover:bg-gray-50 active:scale-[0.97] transition text-center border border-gray-200 hover:border-blue-300"
                  >
                    {concern.icon}
                    <span className="mt-3 text-sm font-medium text-gray-900">
                      {concern.label}
                    </span>
                    <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                      {concern.description}
                    </p>
                  </button>
                )
              )}
            </div>
          </section>
        ))}
      </main>

      {/* Concern Submission Modal */}
      {selectedConcern && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20 px-4">
          <div className="bg-white rounded-2xl p-6 shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-4">
              {selectedConcern.icon}
              <div>
                <h2 className="font-semibold text-lg text-gray-900">
                  {selectedConcern.label}
                </h2>
                <p className="text-sm text-gray-600">
                  {selectedConcern.description}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Dynamic form fields */}
              {selectedConcern.fields.map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                    {field.replace("_", " ")}
                    {field !== "description" && (
                      <span className="text-red-500 ml-1">*</span>
                    )}
                  </label>

                  {field === "urgency" ? (
                    <select
                      value={formData[field] || ""}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Urgency</option>
                      <option value="Low">Low - Can wait a few days</option>
                      <option value="Medium">
                        Medium - Should be addressed soon
                      </option>
                      <option value="High">
                        High - Needs immediate attention
                      </option>
                      <option value="Emergency">
                        Emergency - Requires immediate action
                      </option>
                    </select>
                  ) : field === "assistance_type" ? (
                    <select
                      value={formData[field] || ""}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Type</option>
                      <option value="Financial Assistance">
                        Financial Assistance
                      </option>
                      <option value="Medical Assistance">
                        Medical Assistance
                      </option>
                      <option value="Food Assistance">Food Assistance</option>
                      <option value="Shelter Assistance">
                        Shelter Assistance
                      </option>
                      <option value="Other Assistance">Other Assistance</option>
                    </select>
                  ) : field === "issue_type" ? (
                    <select
                      value={formData[field] || ""}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Issue Type</option>
                      <option value="Road Repair">Road Repair</option>
                      <option value="Drainage Problem">Drainage Problem</option>
                      <option value="Street Light">Street Light</option>
                      <option value="Garbage Collection">
                        Garbage Collection
                      </option>
                      <option value="Water Supply">Water Supply</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : field === "noise_source" ? (
                    <select
                      value={formData[field] || ""}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Noise Source</option>
                      <option value="Neighbor">Neighbor</option>
                      <option value="Construction">Construction</option>
                      <option value="Vehicle">Vehicle</option>
                      <option value="Establishment">Establishment</option>
                      <option value="Event">Event</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : (
                    <textarea
                      value={formData[field] || ""}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      placeholder={`Describe ${field.replace("_", " ")}...`}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={field === "description" ? 4 : 2}
                      required={field !== "description"}
                    />
                  )}
                </div>
              ))}

              {/* Additional information */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Additional Information (Optional)
                </label>
                <textarea
                  value={formData.additional_info || ""}
                  onChange={(e) =>
                    handleInputChange("additional_info", e.target.value)
                  }
                  placeholder="Any additional details that might help us address your concern..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              {/* Location information */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location Details
                </label>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={formData.location || ""}
                    onChange={(e) =>
                      handleInputChange("location", e.target.value)
                    }
                    placeholder="Specific location or address..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setSelectedConcern(null);
                  setFormData({});
                }}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitConcern}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  "Submit Concern"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
