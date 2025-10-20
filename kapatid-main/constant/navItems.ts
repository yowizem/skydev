import {
  House,
  MessageSquarePlus,
  FilePlus,
  Bell,
  Settings,
} from "lucide-react";
import { ComponentType, SVGProps } from "react";

type NavIcon = string | ComponentType<SVGProps<SVGSVGElement>>;

export interface NavItem {
  label: string;
  href: string;
  icon: NavIcon;
}

// Bottom navigation (mobile style)
export const BOTTOM_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: House },
  { label: "Inquiry", href: "/inquiry", icon: FilePlus },
  { label: "Concern", href: "/concern", icon: MessageSquarePlus },
  { label: "Notification", href: "/notification", icon: Bell },
  { label: "Settings", href: "/settings", icon: Settings },
];

// Top navigation (branding + profile/settings)
export const TOP_NAV_ITEMS: NavItem[] = [
  { label: "KapitID", href: "/", icon: "/navbar-icon/KapatID-logo.png" },
  { label: "Profile", href: "/profile", icon: "/profile-pic/resident-pic.png" },
];
