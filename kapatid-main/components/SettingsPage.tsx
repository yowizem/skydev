"use client";

import { useState } from "react";
import {
  Lock,
  LogOut,
  Bell,
  Globe,
  SunMoon,
  Building,
  Users,
  Shield,
  FileText,
} from "lucide-react";

type SettingOption = {
  id: string;
  label: string;
  category: string;
  icon: React.ReactNode;
};

const SETTINGS: SettingOption[] = [
  {
    id: "changePin",
    label: "Change Password / PIN",
    category: "Account",
    icon: <Lock className="w-5 h-5" />,
  },
  {
    id: "logout",
    label: "Logout",
    category: "Account",
    icon: <LogOut className="w-5 h-5" />,
  },
  {
    id: "notifications",
    label: "Notifications Settings",
    category: "App Preferences",
    icon: <Bell className="w-5 h-5" />,
  },
  {
    id: "language",
    label: "Language",
    category: "App Preferences",
    icon: <Globe className="w-5 h-5" />,
  },
  {
    id: "theme",
    label: "Theme",
    category: "App Preferences",
    icon: <SunMoon className="w-5 h-5" />,
  },
  {
    id: "barangayDetails",
    label: "My Barangay Details",
    category: "Barangay Information",
    icon: <Building className="w-5 h-5" />,
  },
  {
    id: "officials",
    label: "Officials Directory",
    category: "Barangay Information",
    icon: <Users className="w-5 h-5" />,
  },
  {
    id: "privacy",
    label: "Data Privacy Policy",
    category: "Privacy & Security",
    icon: <Shield className="w-5 h-5" />,
  },
  {
    id: "terms",
    label: "Terms and Conditions",
    category: "Privacy & Security",
    icon: <FileText className="w-5 h-5" />,
  },
];

export default function SettingsPage() {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const categories = Array.from(new Set(SETTINGS.map((s) => s.category)));

  return (
    <div className="min-h-screen  flex flex-col">
      <main className="px-4 pb-24 w-full max-w-2xl mx-auto flex-1">
        <h2 className="text-xl font-semibold mt-6 mb-4">Settings</h2>

        {categories.map((cat) => (
          <div key={cat} className="mb-6">
            <h3 className="text-md font-medium mb-3">{cat}</h3>
            <div className="flex flex-col gap-3">
              {SETTINGS.filter((s) => s.category === cat).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setActiveModal(opt.id)}
                  className="flex items-center gap-3 bg-white rounded-xl p-4 shadow-sm hover:bg-gray-50 transition active:scale-[0.98] text-left"
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </main>

      {/* === MODALS === */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-20 px-4">
          <div className="bg-white rounded-2xl p-6 shadow-lg max-w-md w-full relative">
            {/* Modal Content */}
            {activeModal === "changePin" && (
              <>
                <h3 className="font-semibold text-lg mb-4">
                  Change Password / PIN
                </h3>
                <input
                  type="password"
                  placeholder="Enter old password"
                  className="w-full p-2 border rounded "
                />
                <hr className="my-2 opacity-50" />
                <input
                  type="password"
                  placeholder="Enter new password"
                  className="w-full p-2 border rounded mb-3"
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  className="w-full p-2 border rounded mb-4"
                />
                <button className="w-full py-2 bg-[#54A9F9] text-white rounded-lg">
                  Save
                </button>
              </>
            )}

            {activeModal === "logout" && (
              <>
                <h3 className="font-semibold text-lg mb-4">Confirm Logout</h3>
                <p className="text-gray-600 mb-4">
                  Are you sure you want to log out?
                </p>
                <button className="w-full py-2 bg-red-500 text-white rounded-lg mb-2">
                  Logout
                </button>
                <button
                  className="w-full py-2 bg-gray-200 rounded-lg"
                  onClick={() => setActiveModal(null)}
                >
                  Cancel
                </button>
              </>
            )}

            {activeModal === "notifications" && (
              <>
                <h3 className="font-semibold text-lg mb-4">Notifications</h3>
                <label className="flex items-center justify-between mb-3">
                  <span>Push Notifications</span>
                  <input type="checkbox" defaultChecked />
                </label>
                <label className="flex items-center justify-between mb-3">
                  <span>Email Alerts</span>
                  <input type="checkbox" />
                </label>
              </>
            )}

            {activeModal === "language" && (
              <>
                <h3 className="font-semibold text-lg mb-4">Select Language</h3>
                <select className="w-full p-2 border rounded">
                  <option>English</option>
                  <option>Tagalog</option>
                  <option>Cebuano</option>
                </select>
              </>
            )}

            {activeModal === "theme" && (
              <>
                <h3 className="font-semibold text-lg mb-4">Theme</h3>
                <button className="w-full py-2 bg-gray-800 text-white rounded-lg mb-2">
                  Dark Mode
                </button>
                <button className="w-full py-2 bg-gray-200 rounded-lg">
                  Light Mode
                </button>
              </>
            )}

            {activeModal === "barangayDetails" && (
              <>
                <h3 className="font-semibold text-lg mb-4">Barangay Details</h3>
                <p className="text-gray-700">Barangay 123, Metro City</p>
                <p className="text-gray-700">Population: ~5,000</p>
                <p className="text-gray-700">
                  Barangay Captain: Juan Dela Cruz
                </p>
              </>
            )}

            {activeModal === "officials" && (
              <>
                <h3 className="font-semibold text-lg mb-4">
                  Officials Directory
                </h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  <li>Juan Dela Cruz - Barangay Captain</li>
                  <li>Maria Santos - Kagawad</li>
                  <li>Pedro Reyes - Treasurer</li>
                </ul>
              </>
            )}

            {activeModal === "privacy" && (
              <>
                <h3 className="font-semibold text-lg mb-4">
                  Data Privacy Policy
                </h3>
                <p className="text-gray-700 text-sm max-h-60 overflow-y-auto">
                  This is a demo privacy policy. All data is handled securely in
                  compliance with the Data Privacy Act. Your personal
                  information will not be shared without your consent.
                </p>
              </>
            )}

            {activeModal === "terms" && (
              <>
                <h3 className="font-semibold text-lg mb-4">
                  Terms & Conditions
                </h3>
                <p className="text-gray-700 text-sm max-h-60 overflow-y-auto">
                  By using this app, you agree to comply with barangay policies,
                  app rules, and data privacy guidelines. This is demo content
                  for presentation purposes only.
                </p>
              </>
            )}

            {/* Close button */}
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
