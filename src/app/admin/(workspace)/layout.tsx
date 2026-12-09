import { Suspense } from "react";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminNotice } from "@/components/admin/AdminShell";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<AdminNotice>Memverifikasi akses admin...</AdminNotice>}>
      <AdminAccess>{children}</AdminAccess>
    </Suspense>
  );
}

async function AdminAccess({ children }: { children: ReactNode }) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login");

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !claimsData?.claims?.sub) redirect("/admin/login");

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", claimsData.claims.sub)
    .maybeSingle();

  if (adminError) {
    console.error("Unable to verify admin membership.", adminError);
    return (
      <main className="admin-setup-error">
        <h1>Admin belum siap</h1>
        <p>Periksa koneksi Supabase dan jalankan migrasi database.</p>
      </main>
    );
  }
  if (!admin) redirect("/admin/login?error=unauthorized");

  const email =
    typeof claimsData.claims.email === "string"
      ? claimsData.claims.email
      : "Admin operasional";

  return <AdminShell email={email}>{children}</AdminShell>;
}
