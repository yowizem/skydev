import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";

export default async function LoginPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If user is already logged in, redirect based on role
  if (user) {
    // Get user role
    const { data: municipality } = await supabase
      .from("municipality")
      .select("role")
      .eq("email", user.email)
      .maybeSingle();

    if (municipality) {
      redirect("/municipality");
    }

    const { data: barangay } = await supabase
      .from("barangays")
      .select("role")
      .eq("email", user.email)
      .maybeSingle();

    if (barangay) {
      redirect("/barangay");
    }

    const { data: resident } = await supabase
      .from("residents")
      .select("role")
      .eq("email", user.email)
      .maybeSingle();

    if (resident) {
      redirect("/dashboard");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Use your email and password to login
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
