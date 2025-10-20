import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import BottomNavBar from "@/components/ui/BottomNavBar";
import TopNavBar from "@/components/ui/TopNavBar";
import { getUserRole } from "@/hooks/useUserRole-server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KapitID",
  description: "one id, one connection",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, role } = await getUserRole();

  // Only show main appp layout for residents

  const isResident = role === "resident";

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background`}
      >
        {" "}
        {isResident ? (
          // Residents only
          <>
            <TopNavBar user={user} role={role} />
            {children}
            <BottomNavBar />
          </>
        ) : (
          // For non-residents (admins or public), just show children

          children
        )}
        <script src="https://cdn.botpress.cloud/webchat/v3.3/inject.js"></script>
        <script
          src="https://files.bpcontent.cloud/2025/10/04/03/20251004031905-Z9Q0Z5MR.js"
          defer
        ></script>
      </body>
    </html>
  );
}
