import { AdminNotice, AdminPageHeading } from "@/components/admin/AdminShell";
import { AddMenuDialog } from "./AddMenuDialog";
import { AdminMenuList } from "./AdminMenuList";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const categoryLabels: Record<string, string> = {
  drink: "Minuman",
  cake: "Kue",
  cookie: "Cookie",
  dessert: "Dessert",
};

function statusMessage(value?: string) {
  if (value === "invalid") return "Periksa kembali nama, kategori, harga, dan tingkat matcha.";
  if (value === "created") return "Menu berhasil ditambahkan.";
  if (value === "updated") return "Perubahan menu berhasil disimpan.";
  if (value === "deleted") return "Menu berhasil dihapus.";
  return "";
}

export default async function AdminMenuPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; success?: string; error?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <AdminNotice>Konfigurasi Supabase belum tersedia.</AdminNotice>;

  const query = supabase
    .from("menu_items")
    .select("id, menu_number, name, description, category, matcha_level, price_idr, badge, image_path, is_available")
    .order("menu_number");
  const { data: menuItems, error } = await query;
  if (error) {
    console.error("Unable to load admin menu.", error);
    return <AdminNotice>Menu tidak dapat dimuat. Periksa migrasi dan kebijakan database Supabase.</AdminNotice>;
  }

  return (
    <>
      <AdminPageHeading
        title="Kelola menu"
        description="Perbarui pilihan matcha, harga, dan ketersediaan menu."
        action={
          <AddMenuDialog
            categories={Object.entries(categoryLabels).map(([value, label]) => ({ value, label }))}
          />
        }
      />
      {statusMessage(params.error) && <AdminNotice>{statusMessage(params.error)}</AdminNotice>}
      {statusMessage(params.success) && <AdminNotice tone="success">{statusMessage(params.success)}</AdminNotice>}

      <section className="admin-panel">
        <AdminMenuList
          key={`${params.q ?? ""}:${params.category ?? ""}`}
          items={menuItems ?? []}
          categoryLabels={categoryLabels}
          initialQuery={params.q ?? ""}
          initialCategory={Object.hasOwn(categoryLabels, params.category ?? "")
            ? params.category ?? ""
            : ""}
        />
      </section>
    </>
  );
}
