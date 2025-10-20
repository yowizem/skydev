"use client";

import { JSX, useState, useEffect } from "react";
import { FileText, HeartPulse, AlertTriangle } from "lucide-react";
import {
  createServiceRequest,
  getServices,
} from "@/app/actions/service-actions";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type Service = {
  id: string;
  name: string;
  description: string;
  category: string;
  required_fields: string[];
  icon: JSX.Element;
};

const serviceIcons: { [key: string]: JSX.Element } = {
  "Barangay Clearance": <FileText className="w-8 h-8" />,
  "Certificate of Residency": <FileText className="w-8 h-8" />,
  "Certificate of Indigency": <FileText className="w-8 h-8" />,
  "Community Tax Certificate (Cedula)": <FileText className="w-8 h-8" />,
  "Barangay Health Services": <HeartPulse className="w-8 h-8" />,
  "Blotter Filing": <AlertTriangle className="w-8 h-8" />,
};

export default function InquiryPage() {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [formData, setFormData] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentResident, setCurrentResident] = useState<any>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    checkUserAndLoadData();
  }, []);

  const checkUserAndLoadData = async () => {
    try {
      // Check if user is logged in and get resident data
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("Please log in to access services");
        router.push("/login");
        return;
      }

      // Get resident data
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

      // Load services
      const servicesData = await getServices();
      const formattedServices = servicesData.map((service) => ({
        ...service,
        icon: serviceIcons[service.name] || <FileText className="w-8 h-8" />,
      }));
      setServices(formattedServices);
    } catch (error) {
      console.error("Error loading data:", error);
      toast.error("Error loading services");
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmitRequest = async () => {
    if (!selectedService || !currentResident) return;

    setIsSubmitting(true);

    try {
      const result = await createServiceRequest(
        currentResident.id,
        selectedService.id,
        formData
      );

      if (result.success) {
        toast.success(result.message);
        setSelectedService(null);
        setFormData({});
        router.refresh();
      } else {
        toast.error(result.message || "Failed to submit request");
      }
    } catch (error) {
      toast.error("An error occurred while submitting your request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = Array.from(
    new Set(services.map((service) => service.category))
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
          <h1 className="text-2xl font-bold text-gray-900">
            Barangay Services
          </h1>
          <p className="text-gray-600 mt-2">
            Request certificates and services from your barangay
          </p>
        </div>

        {categories.map((category) => (
          <section key={category} className="mt-8">
            <h2 className="text-lg font-semibold mb-3">{category}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {services
                .filter((s) => s.category === category)
                .map((service) => (
                  <button
                    key={service.id}
                    onClick={() => setSelectedService(service)}
                    className="flex flex-col items-center justify-center bg-white rounded-2xl shadow-md p-6 hover:bg-gray-50 active:scale-[0.97] transition text-center border border-gray-200"
                  >
                    {service.icon}
                    <span className="mt-3 text-sm font-medium">
                      {service.name}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {service.description}
                    </p>
                  </button>
                ))}
            </div>
          </section>
        ))}
      </main>

      {/* Service Request Modal */}
      {selectedService && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20 px-4">
          <div className="bg-white rounded-2xl p-6 shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h2 className="font-semibold text-lg mb-4">
              Request {selectedService.name}
            </h2>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-3">
                  {selectedService.description}
                </p>
              </div>

              {/* Dynamic form fields based on required_fields */}
              {selectedService.required_fields.map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                    {field.replace("_", " ")}
                  </label>
                  {field === "purpose" ? (
                    <select
                      value={formData[field] || ""}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Purpose</option>
                      <option value="Employment">Employment</option>
                      <option value="School Requirement">
                        School Requirement
                      </option>
                      <option value="Business Permit">Business Permit</option>
                      <option value="Government Transaction">
                        Government Transaction
                      </option>
                      <option value="Personal Use">Personal Use</option>
                      <option value="Other">Other</option>
                    </select>
                  ) : field === "valid_id" ? (
                    <select
                      value={formData[field] || ""}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Valid ID</option>
                      <option value="Passport">Passport</option>
                      <option value="Driver's License">
                        Driver&apos;s License
                      </option>
                      <option value="SSS ID">SSS ID</option>
                      <option value="PhilHealth ID">PhilHealth ID</option>
                      <option value="Postal ID">Postal ID</option>
                      <option value="Voter's ID">Voter&apos;s ID</option>
                    </select>
                  ) : field === "income_bracket" ? (
                    <select
                      value={formData[field] || ""}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Income Bracket</option>
                      <option value="Below 10,000">Below ₱10,000</option>
                      <option value="10,000 - 20,000">₱10,000 - ₱20,000</option>
                      <option value="20,000 - 30,000">₱20,000 - ₱30,000</option>
                      <option value="30,000 - 40,000">₱30,000 - ₱40,000</option>
                    </select>
                  ) : (
                    <textarea
                      value={formData[field] || ""}
                      onChange={(e) => handleInputChange(field, e.target.value)}
                      placeholder={`Enter ${field.replace("_", " ")}`}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      rows={3}
                      required
                    />
                  )}
                </div>
              ))}

              {/* Additional notes field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Additional Notes (Optional)
                </label>
                <textarea
                  value={formData.additional_notes || ""}
                  onChange={(e) =>
                    handleInputChange("additional_notes", e.target.value)
                  }
                  placeholder="Any additional information..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={2}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setSelectedService(null);
                  setFormData({});
                }}
                className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitRequest}
                disabled={
                  isSubmitting ||
                  !selectedService.required_fields.every(
                    (field) => formData[field]
                  )
                }
                className="flex-1 px-4 py-2 bg-custom-primary text-white rounded-lg hover:bg-custom-secondary disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  "Submit Request"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
