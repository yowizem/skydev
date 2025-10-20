import DashboardPage from "@/components/DashboardPage";
import { getUserRole } from "@/hooks/useUserRole-server";
import { redirect } from "next/navigation";

export default async function page() {
  const { user, role } = await getUserRole();

  // Only residents can access the dashboard
  if (!user || role !== "resident") {
    redirect("/");
  }

  return (
    <div>
      <DashboardPage user={user} role={role} />
    </div>
  );
}
