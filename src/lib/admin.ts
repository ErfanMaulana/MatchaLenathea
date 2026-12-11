import "server-only";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export { formatIDR } from "@/lib/format";

export async function requireAdminClient() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    throw new Error("Supabase is not configured for admin actions.");
  }

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims?.sub) {
    throw new Error("Authentication is required for this admin action.");
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", claimsData.claims.sub)
    .maybeSingle();

  if (adminError) {
    throw new Error(`Unable to verify admin membership: ${adminError.message}`);
  }
  if (!admin) {
    throw new Error("This account is not authorized to perform admin actions.");
  }
  return supabase;
}

export function formatAdminDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}
