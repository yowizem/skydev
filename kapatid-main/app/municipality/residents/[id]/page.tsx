"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import {
  Download,
  Printer,
  Mail,
  Phone,
  MapPin,
  Calendar,
  User,
} from "lucide-react";

interface Resident {
  id: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  suffix: string;
  resident_unique_id: string;
  gender: string;
  email: string;
  birth_date: string;
  civil_status: string;
  address: string;
  birth_place: string;
  residence_since: string;
  contact_number: string;
  blood_type: string;
  nationality: string;
  is_voter: boolean;
  occupation: string;
  profile_picture_url: string;
  verification_status: string;
  created_at: string;
  updated_at: string;
  barangay_id: string;
  barangays: {
    name: string;
    email: string;
  };
}

export default function ResidentDetailsPage() {
  const [resident, setResident] = useState<Resident | null>(null);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    fetchResident();
  }, []);

  const fetchResident = async () => {
    try {
      const { data, error } = await supabase
        .from("residents")
        .select(
          `
          *,
          barangays (
            name,
            email
          )
        `
        )
        .eq("id", params.id)
        .single();

      if (error) throw error;
      setResident(data);
    } catch (error) {
      console.error("Error fetching resident:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age;
  };

  const printResidentInfo = () => {
    window.print();
  };

  const generateIDCard = () => {
    // This would generate a PDF ID card in a real implementation
    alert("ID Card generation feature would be implemented here");
  };

  const sendEmail = () => {
    if (resident) {
      window.location.href = `mailto:${resident.email}`;
    }
  };

  const makeCall = () => {
    if (resident) {
      window.location.href = `tel:${resident.contact_number}`;
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading resident information...</div>
      </div>
    );
  }

  if (!resident) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-red-600">Resident not found</div>
      </div>
    );
  }

  const age = resident.birth_date ? calculateAge(resident.birth_date) : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href={`/municipality/barangays/${resident.barangay_id}/residents`}
        className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 mb-6"
      >
        ← Back to Residents List
      </Link>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 mb-6">
        <button
          onClick={generateIDCard}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          <Download className="w-4 h-4" />
          Generate ID
        </button>
        <button
          onClick={printResidentInfo}
          className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
        >
          <Printer className="w-4 h-4" />
          Print
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8 text-white">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <img
              src={resident.profile_picture_url || "/default-avatar.png"}
              alt="Profile"
              className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
            />
            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2">
                {resident.first_name} {resident.middle_name}{" "}
                {resident.last_name} {resident.suffix}
              </h1>
              <p className="text-blue-100 mb-1">
                Resident ID: {resident.resident_unique_id}
              </p>
              <div className="flex flex-wrap gap-4 text-blue-100 text-sm">
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span className="capitalize">{resident.gender}</span>
                </div>
                {age && (
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{age} years old</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <span>•</span>
                  <span>{resident.civil_status}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>•</span>
                  <span>{resident.barangays.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Personal Information */}
            <div className="lg:col-span-2 space-y-6">
              {/* Contact Information */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Contact Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Email Address
                    </label>
                    <div className="flex items-center gap-2">
                      <p className="text-gray-900">{resident.email}</p>
                      <button
                        onClick={sendEmail}
                        className="text-blue-600 hover:text-blue-700"
                        title="Send Email"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Contact Number
                    </label>
                    <div className="flex items-center gap-2">
                      <p className="text-gray-900">{resident.contact_number}</p>
                      <button
                        onClick={makeCall}
                        className="text-green-600 hover:text-green-700"
                        title="Make Call"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Address
                    </label>
                    <p className="text-gray-900 flex items-start gap-1">
                      <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                      {resident.address}
                    </p>
                  </div>
                </div>
              </div>

              {/* Personal Details */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Personal Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Birth Date
                    </label>
                    <p className="text-gray-900">
                      {resident.birth_date
                        ? new Date(resident.birth_date).toLocaleDateString()
                        : "N/A"}
                      {age && ` (${age} years old)`}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Birth Place
                    </label>
                    <p className="text-gray-900">
                      {resident.birth_place || "N/A"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Civil Status
                    </label>
                    <p className="text-gray-900">{resident.civil_status}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Nationality
                    </label>
                    <p className="text-gray-900">
                      {resident.nationality || "Filipino"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Blood Type
                    </label>
                    <p className="text-gray-900">
                      {resident.blood_type || "N/A"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Occupation
                    </label>
                    <p className="text-gray-900">
                      {resident.occupation || "N/A"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Registered Voter
                    </label>
                    <p className="text-gray-900">
                      {resident.is_voter ? "Yes" : "No"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Residence Since
                    </label>
                    <p className="text-gray-900">
                      {resident.residence_since
                        ? new Date(
                            resident.residence_since
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* System Information */}
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Barangay Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Barangay
                    </label>
                    <p className="text-gray-900 font-medium">
                      {resident.barangays.name}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Barangay Email
                    </label>
                    <p className="text-gray-900">{resident.barangays.email}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  System Information
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Resident ID
                    </label>
                    <p className="text-gray-900 font-mono text-sm">
                      {resident.resident_unique_id}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Registration Date
                    </label>
                    <p className="text-gray-900">
                      {new Date(resident.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Last Updated
                    </label>
                    <p className="text-gray-900">
                      {new Date(resident.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-600 mb-1">
                      Verification Status
                    </label>
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        resident.verification_status === "Verified"
                          ? "bg-green-100 text-green-800"
                          : resident.verification_status === "Pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {resident.verification_status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
