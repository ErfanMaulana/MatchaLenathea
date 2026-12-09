import Image from "next/image";
import { AdminNotice, AdminPageHeading } from "@/components/admin/AdminShell";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { createMenuItem, deleteMenuItem, updateMenuItem } from "./actions";
import { formatIDR } from "@/lib/admin";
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

  let query = supabase
    .from("menu_items")
    .select("id, menu_number, name, description, category, matcha_level, price_idr, badge, image_path, is_available")
    .order("menu_number");
  if (params.q?.trim()) query = query.ilike("name", `%${params.q.trim()}%`);
  if (params.category && Object.hasOwn(categoryLabels, params.category)) {
    query = query.eq("category", params.category);
  }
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
        action={<a className="admin-button" href="#add-menu">+ Tambah menu</a>}
      />
      {statusMessage(params.error) && <AdminNotice>{statusMessage(params.error)}</AdminNotice>}
      {statusMessage(params.success) && <AdminNotice tone="success">{statusMessage(params.success)}</AdminNotice>}
      <section className="admin-panel admin-menu-create" id="add-menu">
        <div className="admin-panel-heading">
          <div><span className="admin-eyebrow">Menu baru</span><h2>Tambah menu</h2></div>
        </div>
        <form action={createMenuItem} className="admin-form-grid">
          <label>Nama menu<input name="name" required maxLength={100} /></label>
          <label>Nomor menu<input name="menu_number" required pattern="\d{2,3}" placeholder="13" /></label>
          <label>Kategori<select name="category" defaultValue="drink">{Object.entries(categoryLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label>
          <label>Harga (IDR)<input name="price_idr" type="number" min="1" step="1000" required /></label>
          <label>Tingkat matcha (1–5)<input name="matcha_level" type="number" min="1" max="5" defaultValue="3" required /></label>
          <label>Badge<input name="badge" maxLength={60} placeholder="Best seller (opsional)" /></label>
          <label className="admin-form-wide">Deskripsi<input name="description" maxLength={300} /></label>
          <label className="admin-form-wide">Path gambar<input name="image_path" placeholder="/menu/nama-file.png" required /></label>
          <label>Ketersediaan<select name="is_available" defaultValue="true"><option value="true">Tersedia</option><option value="false">Tidak tersedia</option></select></label>
          <div className="admin-form-submit"><button className="admin-button" type="submit">Simpan menu</button></div>
        </form>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><span className="admin-eyebrow">{menuItems.length} item</span><h2>Semua menu</h2></div>
          <form method="get" className="admin-filter-form">
            <input name="q" defaultValue={params.q} aria-label="Cari menu" placeholder="Cari menu..." />
            <select name="category" defaultValue={params.category ?? ""} aria-label="Filter kategori">
              <option value="">Semua kategori</option>
              {Object.entries(categoryLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
            </select>
            <button type="submit" className="admin-button secondary">Filter</button>
          </form>
        </div>
        {menuItems.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table admin-menu-table">
              <thead><tr><th>Menu</th><th>Kategori</th><th>Harga</th><th>Matcha</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {menuItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-menu-name">
                        {item.image_path ? <Image src={item.image_path} alt="" width={50} height={50} unoptimized /> : <span className="admin-image-placeholder">ML</span>}
                        <span><strong>{item.name}</strong><small>#{item.menu_number} {item.badge ? `· ${item.badge}` : ""}</small></span>
                      </div>
                      <details className="admin-edit-details">
                        <summary>Edit detail</summary>
                        <form action={updateMenuItem} className="admin-edit-form">
                          <input type="hidden" name="id" value={item.id} />
                          <label>Nama<input name="name" defaultValue={item.name} required /></label>
                          <label>Kategori<select name="category" defaultValue={item.category}>{Object.entries(categoryLabels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label>
                          <label>Harga<input name="price_idr" type="number" min="1" defaultValue={item.price_idr} required /></label>
                          <label>Matcha<input name="matcha_level" type="number" min="1" max="5" defaultValue={item.matcha_level} required /></label>
                          <label>Badge<input name="badge" defaultValue={item.badge ?? ""} /></label>
                          <label>Deskripsi<input name="description" defaultValue={item.description} /></label>
                          <label>Path gambar<input name="image_path" defaultValue={item.image_path} required /></label>
                          <label>Ketersediaan<select name="is_available" defaultValue={String(item.is_available)}><option value="true">Tersedia</option><option value="false">Tidak tersedia</option></select></label>
                          <button className="admin-button" type="submit">Simpan perubahan</button>
                        </form>
                      </details>
                    </td>
                    <td>{categoryLabels[item.category] ?? item.category}</td>
                    <td>{formatIDR(item.price_idr)}</td>
                    <td>{item.matcha_level}/5</td>
                    <td><span className={`admin-status ${item.is_available ? "ready" : "cancelled"}`}>{item.is_available ? "Tersedia" : "Habis"}</span></td>
                    <td>
                      <form action={deleteMenuItem}>
                        <input type="hidden" name="id" value={item.id} />
                        <ConfirmSubmitButton className="admin-delete-button" message={`Hapus ${item.name} dari menu?`}>Hapus</ConfirmSubmitButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty-state"><h3>Menu tidak ditemukan</h3><p>Ubah pencarian atau tambahkan item menu baru.</p></div>
        )}
      </section>
    </>
  );
}
