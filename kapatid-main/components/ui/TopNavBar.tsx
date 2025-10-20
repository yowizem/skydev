"use client";

import { TOP_NAV_ITEMS } from "@/constant/navItems";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { LogOut, User, Settings } from "lucide-react";

interface TopNavBarProps {
  user?: any;
  role?: string | null;
  userData?: any;
}

export default function TopNavBar({ user, userData }: TopNavBarProps) {
  const router = useRouter();
  const supabase = createClient();
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(
    null
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  console.log("User data in TopNavBar:", user.profile_picture_url);
  // Extract profile picture URL from user data

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  // Get logo and profile items only
  const logoItem = TOP_NAV_ITEMS.find((item) => item.label === "KapitID");

  return (
    <nav
      className="
        bg-[#F9F9F9] 
        px-4 py-3 mb-4 
        flex justify-between items-center 
        shadow-md 
        sticky top-0 w-full 
        sm:w-[90%] sm:left-[5%] sm:rounded-2xl
        z-50
      "
    >
      {/* Left: Logo */}
      {logoItem && (
        <Link href={logoItem.href} className="flex items-center gap-2">
          <Image
            src={logoItem.icon as string}
            alt={logoItem.label}
            width={120}
            height={40}
            priority
            className="w-24 h-10 object-contain"
          />
        </Link>
      )}

      {/* Middle: Empty Space (Flex grow to push profile to right) */}
      <div className="flex-grow"></div>

      {/* Right: Profile with Dropdown */}
      <div className="relative" ref={dropdownRef}>
        {!user ? (
          // Login button when not logged in
          <Link href="/login" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">Login</span>
            </div>
          </Link>
        ) : (
          // Profile dropdown when logged in
          <div className="flex items-center gap-4">
            {/* User greeting - hidden on mobile, shown on desktop */}
            <span className="text-sm text-gray-600 hidden sm:block">
              Hi, {user?.first_name || "Resident"}
            </span>

            {/* Profile picture with dropdown */}
            <button
              onClick={toggleDropdown}
              className="flex items-center gap-2 group focus:outline-none"
            >
              <div className="relative">
                <Image
                  src={
                    user?.profile_picture_url || "/profile-pic/resident-pic.png"
                  }
                  alt="Profile"
                  width={40}
                  height={40}
                  className="rounded-full object-cover border border-gray-300 w-10 h-10 hover:border-blue-500 transition-colors"
                  onError={(e) => {
                    e.currentTarget.src = "/profile-pic/resident-pic.png";
                  }}
                />
                {/* Active indicator dot */}
                {isDropdownOpen && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                )}
              </div>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 top-12 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                {/* User info */}
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {userData?.first_name || "User"}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {userData?.email || user?.email}
                  </p>
                </div>

                {/* Profile link */}
                <Link
                  href="/profile"
                  className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <User className="w-4 h-4 mr-3" />
                  My Digital ID
                </Link>

                {/* Settings link */}
                <Link
                  href="/settings"
                  className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <Settings className="w-4 h-4 mr-3" />
                  Settings
                </Link>

                {/* Logout button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100 mt-2"
                >
                  <LogOut className="w-4 h-4 mr-3" />
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
