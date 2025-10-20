"use client";

import { BOTTOM_NAV_ITEMS } from "@/constant/navItems";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NotificationBadge } from "./NotificationBadge";

export default function BottomNavBar() {
  const pathname = usePathname();

  return (
    <nav
      className="
        bg-[#F9F9F9] 
        px-2 sm:px-4 py-2.5 
        flex justify-around 
        shadow-2xl 
        fixed bottom-0 w-full 
        sm:bottom-5 sm:w-[70%] sm:left-[15%] 
        sm:rounded-4xl
      "
    >
      {BOTTOM_NAV_ITEMS.map((item, id) => {
        const isActive = pathname === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={id}
            href={item.href}
            className="flex flex-col items-center justify-center group relative"
          >
            <div className="relative">
              <Icon
                className={`w-6 h-6 transition-colors duration-200 ${
                  isActive
                    ? "text-custom-primary"
                    : "text-gray-900 group-hover:text-custom-primary"
                }`}
              />
              {item.label === "Notification" && <NotificationBadge />}
            </div>
            <span
              className={`text-xs transition-colors duration-200 ${
                isActive
                  ? "text-custom-primary"
                  : "text-gray-900 group-hover:text-custom-primary"
              }`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
