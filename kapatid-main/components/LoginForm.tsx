"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.user) {
        const userEmail = data.user.email;

        // Check BOTH tables simultaneously to find where the user belongs
        const [municipalityResult, barangayResult, residentResult] =
          await Promise.all([
            // Check municipality table
            supabase
              .from("municipality")
              .select("id, name, role")
              .eq("email", userEmail)
              .single(),

            // Check barangays table
            supabase
              .from("barangays")
              .select("id, name, role")
              .eq("email", userEmail)
              .single(),
            supabase
              .from("residents")
              .select("id, first_name, role,verification_status")
              .eq("email", userEmail)
              .single(),
          ]);

        console.log("Municipality result:", municipalityResult);
        console.log("Barangay result:", barangayResult);
        console.log("Resident result:", residentResult);

        // Check if user is in municipality table
        if (municipalityResult.data) {
          console.log("Redirecting to municipality dashboard");
          router.push("/municipality");
        }
        // Check if user is in barangays table
        else if (barangayResult.data) {
          console.log("Redirecting to barangay dashboard");
          router.push("/barangay");
        } else if (
          residentResult.data &&
          residentResult.data.verification_status === "Verified"
        ) {
          console.log("Redirecting to resident dashboard");
          router.push("/dashboard");
        } else {
          console.log("No access rights found");
          setError("No access rights found for this account");
          // Sign out since they don't have access
          await supabase.auth.signOut();
          return;
        }

        router.refresh();
      }
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    alert(
      "Forgot password feature is currently under development. Please contact support for assistance."
    );
  };

  return (
    <form className="mt-8 space-y-6" onSubmit={handleLogin}>
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700"
        >
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-gray-700"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleForgotPassword}
          className="text-sm text-blue-600 hover:text-blue-500 transition-colors duration-200"
        >
          Forgot your password?
        </button>
      </div>

      <div>
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors duration-200"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </div>
      

      <div className="text-center">
        <p className="text-sm text-gray-600">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="text-blue-600 hover:text-blue-500 font-medium transition-colors duration-200"
          >
            Create Account
          </Link>
        </p>
      </div>

      <div className="border-t pt-4">
        <p className="text-sm text-gray-600 text-center mb-2">Demo Accounts:</p>
        <div className="text-xs text-gray-500 space-y-1">
          <p>Municipality: admin@balanga.gov / admin123</p>
          <p>Barangay: admin.powerrangers@balanga.gov / barangay123</p>
          <p>Resident: shane123@gmail.com / resident123</p>
        </div>
      </div>
    </form>
  );
}
