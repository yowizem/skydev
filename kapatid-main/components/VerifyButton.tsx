import { createClient } from "@/utils/supabase/server";

export default function VerifyButton({ residentId }: { residentId: string }) {
  const verifyResident = async () => {
    "use server";

    const supabase = await createClient();

    try {
      const { error } = await supabase
        .from("residents")
        .update({
          verification_status: "Verified",
          verified_at: new Date().toISOString(),
        })
        .eq("id", residentId);

      if (error) {
        console.error("Error verifying resident:", error);
        throw error;
      }

      // Refresh the page to show updated data
      // In a real app, you might want to use revalidatePath or redirect
      window.location.reload();
    } catch (error) {
      console.error("Failed to verify resident:", error);
    }
  };

  return (
    <form action={verifyResident}>
      <button
        type="submit"
        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
      >
        Approve
      </button>
    </form>
  );
}
