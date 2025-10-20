import { Providers } from "@/components/providers";
import { getUserRole } from "@/hooks/useUserRole-server";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function MunicipalityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role, userData } = await getUserRole();

  // If no user or not municipality admin, redirect to login
  if (!user || role !== "municipality_admin") {
    redirect("/login");
  }

  const handleLogout = async () => {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  };

  return (
    <Providers>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Municipality Dashboard
                </h1>
                <p className="text-sm text-gray-600">
                  {userData?.name || "Municipality Administration"}
                </p>
              </div>

              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {user.email}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {role?.replace("_", " ")}
                  </p>
                </div>
                <form action={handleLogout}>
                  <button
                    type="submit"
                    className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                  >
                    Logout
                  </button>
                </form>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>
    </Providers>
  );
}
