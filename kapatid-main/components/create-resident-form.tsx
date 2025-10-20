"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Upload, X } from "lucide-react";
import { createResident } from "@/app/actions/resident-actions";
import { createClient } from "@/utils/supabase/client";
import toast from "react-hot-toast";
import Image from "next/image";

export default function CreateResidentForm() {
  const router = useRouter();
  const supabase = createClient();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Get current user on component mount
  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.email) {
        setUserEmail(user.email);
        console.log("👤 Current user email:", user.email);
      } else {
        console.log("❌ No user found");
        toast.error("Please log in to create residents");
      }
    };

    getUser();
  }, [supabase]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setErrors({ ...errors, profilePicture: "Please select an image file" });
        toast.error("Please select a valid image file");
        return;
      }

      // Validate file size
      if (file.size > 2 * 1024 * 1024) {
        setErrors({ ...errors, profilePicture: "Image must be less than 2MB" });
        toast.error("Image must be less than 2MB");
        return;
      }

      setSelectedFile(file);
      setErrors({ ...errors, profilePicture: "" });

      // Create preview
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      toast.success("Profile picture selected successfully!");
    }
  };

  const removeImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.success("Profile picture removed");
  };

  const handleSubmit = async (formData: FormData) => {
    console.log("🔄 Form submission started");

    if (!userEmail) {
      toast.error("Please log in to create residents");
      return;
    }

    setIsLoading(true);
    setErrors({});

    // Show loading toast
    const loadingToast = toast.loading("Creating resident...");

    try {
      // Add the file to formData if it exists
      if (selectedFile) {
        formData.append("profilePicture", selectedFile);
        console.log("📎 File added to formData");
      }

      console.log("📧 Passing user email to server:", userEmail);
      const result = await createResident(formData, userEmail);
      console.log("📨 Server response:", result);

      if (result.success) {
        // Dismiss loading toast and show success
        toast.dismiss(loadingToast);
        toast.success(result.message || "Resident created successfully! 🎉");
        console.log("✅ Success - redirecting...");

        // Wait a bit for the user to see the toast before redirecting
        setTimeout(() => {
          router.push("/barangay");
          router.refresh();
        }, 2000);
      } else {
        // Dismiss loading toast and show error
        toast.dismiss(loadingToast);

        console.log("❌ Server returned errors:", result);
        // Show specific field errors or general error
        if (result.errors) {
          setErrors(result.errors);
          toast.error("Please fix the form errors below");
        } else {
          toast.error(result.message || "Failed to create resident");
        }
      }
    } catch (error: any) {
      // Dismiss loading toast and show error
      toast.dismiss(loadingToast);

      console.error("💥 Form submission error:", error);
      toast.error(error.message || "An unexpected error occurred");
      setErrors({ general: error.message || "An error occurred" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link
        href="/barangay"
        className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700 mb-6"
      >
        ← Back to Dashboard
      </Link>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Add New Resident
        </h2>
        <p className="text-gray-600 mb-6">
          Register a new resident in your barangay with complete information
        </p>

        {!userEmail && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-yellow-700 text-sm">
              Please make sure you are logged in as a barangay administrator.
            </p>
          </div>
        )}

        <form action={handleSubmit} className="space-y-6">
          {/* Profile Picture Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture
            </label>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                  {previewUrl ? (
                    <>
                      <Image
                        src={previewUrl}
                        alt="Profile preview"
                        className="w-full h-full object-cover"
                        width={80}
                        height={80}
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <Upload className="w-6 h-6 text-gray-400" />
                  )}
                </div>
              </div>
              <div className="flex-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  name="profilePicture"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-colors"
                />
                <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 2MB</p>
                {errors.profilePicture && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.profilePicture}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Personal Information Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* First Name */}
            <div>
              <label
                htmlFor="first_name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                First Name *
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="First name"
              />
              {errors.first_name && (
                <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>
              )}
            </div>

            {/* Middle Name */}
            <div>
              <label
                htmlFor="middle_name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Middle Name
              </label>
              <input
                type="text"
                id="middle_name"
                name="middle_name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Middle name"
              />
            </div>

            {/* Last Name */}
            <div>
              <label
                htmlFor="last_name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Last Name *
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Last name"
              />
              {errors.last_name && (
                <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Suffix */}
            <div>
              <label
                htmlFor="suffix"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Suffix
              </label>
              <input
                type="text"
                id="suffix"
                name="suffix"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Jr., Sr., III, etc."
              />
            </div>

            {/* Gender */}
            <div>
              <label
                htmlFor="gender"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Gender *
              </label>
              <select
                id="gender"
                name="gender"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              {errors.gender && (
                <p className="text-red-500 text-xs mt-1">{errors.gender}</p>
              )}
            </div>
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Enter email address"
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            {/* Contact Number */}
            <div>
              <label
                htmlFor="contact_number"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Contact Number *
              </label>
              <input
                type="tel"
                id="contact_number"
                name="contact_number"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="09XXXXXXXXX"
              />
              {errors.contact_number && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.contact_number}
                </p>
              )}
            </div>
          </div>

          {/* Birth Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Birth Date */}
            <div>
              <label
                htmlFor="birth_date"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Birth Date *
              </label>
              <input
                type="date"
                id="birth_date"
                name="birth_date"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
              {errors.birth_date && (
                <p className="text-red-500 text-xs mt-1">{errors.birth_date}</p>
              )}
            </div>

            {/* Birth Place */}
            <div>
              <label
                htmlFor="birth_place"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Birth Place
              </label>
              <input
                type="text"
                id="birth_place"
                name="birth_place"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="City, Province"
              />
            </div>
          </div>

          {/* Civil Status and Nationality */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Civil Status */}
            <div>
              <label
                htmlFor="civil_status"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Civil Status *
              </label>
              <select
                id="civil_status"
                name="civil_status"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Civil Status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
                <option value="Widowed">Widowed</option>
                <option value="Separated">Separated</option>
              </select>
              {errors.civil_status && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.civil_status}
                </p>
              )}
            </div>

            {/* Nationality */}
            <div>
              <label
                htmlFor="nationality"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Nationality
              </label>
              <input
                type="text"
                id="nationality"
                name="nationality"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Filipino"
                defaultValue="Filipino"
              />
            </div>
          </div>

          {/* Address Information */}
          <div>
            <label
              htmlFor="address"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Complete Address *
            </label>
            <textarea
              id="address"
              name="address"
              required
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              placeholder="House No., Street, Barangay, City/Municipality"
            />
            {errors.address && (
              <p className="text-red-500 text-xs mt-1">{errors.address}</p>
            )}
          </div>

          {/* Residence and Voter Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Residence Since */}
            <div>
              <label
                htmlFor="residence_since"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Residence Since
              </label>
              <input
                type="date"
                id="residence_since"
                name="residence_since"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              />
            </div>

            {/* Is Voter */}
            <div>
              <label
                htmlFor="is_voter"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Registered Voter
              </label>
              <select
                id="is_voter"
                name="is_voter"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
          </div>

          {/* Medical and Occupation Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Blood Type */}
            <div>
              <label
                htmlFor="blood_type"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Blood Type
              </label>
              <select
                id="blood_type"
                name="blood_type"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
              >
                <option value="">Select Blood Type</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            {/* Occupation */}
            <div>
              <label
                htmlFor="occupation"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Occupation
              </label>
              <input
                type="text"
                id="occupation"
                name="occupation"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                placeholder="Occupation"
              />
            </div>
          </div>

          {/* Account Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Account Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Password *
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Enter password (min. 6 characters)"
                />
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Confirm Password *
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Confirm password"
                />
                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
            <Link
              href="/barangay"
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isLoading || !userEmail}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center transition-colors"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Creating...
                </>
              ) : (
                "Create Resident"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
