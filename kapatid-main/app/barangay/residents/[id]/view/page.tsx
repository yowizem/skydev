import React from "react";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Calendar, Phone, Mail, MapPin, User, FileText } from "lucide-react";

export default async function ViewResidentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: resident, error } = await supabase
    .from("residents")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !resident) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-sm border border-red-200 p-6 text-center">
            <h2 className="text-xl font-bold text-red-600 mb-2">Error</h2>
            <p className="text-gray-600">
              Resident not found or failed to load data
            </p>
            <Link
              href="/barangay"
              className="inline-block mt-4 text-blue-600 hover:text-blue-700"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      Verified: "bg-green-100 text-green-800 border-green-200",
      Pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      Rejected: "bg-red-100 text-red-800 border-red-200",
    };
    return (
      statusConfig[status as keyof typeof statusConfig] ||
      "bg-gray-100 text-gray-800 border-gray-200"
    );
  };

  const getCivilStatusBadge = (status: string) => {
    const statusConfig = {
      Single: "bg-blue-100 text-blue-800",
      Married: "bg-green-100 text-green-800",
      Widowed: "bg-gray-100 text-gray-800",
      Divorced: "bg-red-100 text-red-800",
      Separated: "bg-orange-100 text-orange-800",
    };
    return (
      statusConfig[status as keyof typeof statusConfig] ||
      "bg-gray-100 text-gray-800"
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/barangay"
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 mb-4"
          >
            ← Back to Dashboard
          </Link>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Resident Profile
              </h1>
              <p className="text-gray-600">
                View complete resident information
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href={`/barangay/residents/${resident.id}`}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
              >
                Edit Resident
              </Link>
              <Link
                href="/barangay"
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Back to List
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-8 text-white">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <div className="relative">
                <img
                  src={resident.profile_picture_url || "/default-avatar.png"}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                />
                <div
                  className={`absolute -bottom-2 -right-2 px-3 py-1 rounded-full text-xs font-semibold border-2 border-white ${getStatusBadge(
                    resident.verification_status
                  )}`}
                >
                  {resident.verification_status}
                </div>
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-2">
                  {resident.first_name} {resident.middle_name}{" "}
                  {resident.last_name} {resident.suffix}
                </h2>
                <p className="text-blue-100 mb-1">
                  Resident ID: {resident.resident_unique_id}
                </p>
                <div className="flex flex-wrap gap-4 text-blue-100 text-sm">
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span className="capitalize">{resident.gender}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {resident.birth_date
                        ? new Date(resident.birth_date).toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    <span>{resident.civil_status}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Personal Information */}
              <div className="lg:col-span-2 space-y-6">
                {/* Contact Information */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-blue-600" />
                    Contact Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Email Address
                      </label>
                      <p className="text-gray-900">{resident.email}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Contact Number
                      </label>
                      <p className="text-gray-900 flex items-center gap-1">
                        <Phone className="w-4 h-4 text-gray-400" />
                        {resident.contact_number}
                      </p>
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
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCivilStatusBadge(
                          resident.civil_status
                        )}`}
                      >
                        {resident.civil_status}
                      </span>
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
                  </div>
                </div>
              </div>

              {/* Right Column - Additional Information */}
              <div className="space-y-6">
                {/* Residence Information */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Residence Information
                  </h3>
                  <div className="space-y-3">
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
                    <div>
                      <label className="block text-sm font-medium text-gray-600 mb-1">
                        Registered Voter
                      </label>
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          resident.is_voter
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {resident.is_voter ? "Yes" : "No"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* System Information */}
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
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadge(
                          resident.verification_status
                        )}`}
                      >
                        {resident.verification_status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                  <h3 className="text-lg font-semibold text-blue-900 mb-4">
                    Quick Actions
                  </h3>
                  <div className="space-y-2">
                    <Link
                      href={`/barangay/residents/${resident.id}`}
                      className="w-full block text-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Edit Profile
                    </Link>
                    <button className="w-full px-4 py-2 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors">
                      Generate ID Card
                    </button>
                    <button className="w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                      Print Profile
                    </button>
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
