import Link from "next/link";
import { AdminNotice, AdminPageHeading } from "@/components/admin/AdminShell";
import { formatAdminDate, formatIDR } from "@/lib/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const statusLabels: Record<string, string> = {
  new: "Baru",
  processing: "Diproses",
  ready: "Siap diambil",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

export default async function AdminDashboardPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <AdminNotice>Konfigurasi Supabase belum tersedia.</AdminNotice>;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const [ordersResult, menuResult, availableResult, revenueResult] =
    await Promise.all([
      supabase
        .from("orders")
        .select("id, reference, status, payment_status, total_idr, created_at, outlet")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase.from("menu_items").select("id", { count: "exact", head: true }),
      supabase
        .from("menu_items")
        .select("id", { count: "exact", head: true })
        .eq("is_available", true),
      supabase
        .from("orders")
        .select("total_idr")
        .eq("payment_status", "paid")
        .gte("created_at", startOfDay.toISOString()),
    ]);

  const queryError =
    ordersResult.error ??
    menuResult.error ??
    availableResult.error ??
    revenueResult.error;
  if (queryError) {
    console.error("Unable to load admin dashboard data.", queryError);
    return (
      <>
        <AdminPageHeading
          title="Dashboard"
          description="Ringkasan operasional Matcha Lenathea."
        />
        <AdminNotice>Data dashboard tidak dapat dimuat. Periksa koneksi dan kebijakan database Supabase.</AdminNotice>
      </>
    );
  }

  const paidToday = (revenueResult.data ?? []).reduce(
    (total, order) => total + order.total_idr,
    0,
  );
  const newOrders = (ordersResult.data ?? []).filter(
    (order) => order.status === "new",
  ).length;

  return (
    <>
      <AdminPageHeading
        title="Dashboard"
        description="Ringkasan operasional Matcha Lenathea hari ini."
        action={<span className="admin-live-pill"><span /> Data live</span>}
      />
      <section className="admin-metric-grid" aria-label="Ringkasan hari ini">
        <article className="admin-metric-card">
          <span>Pesanan baru</span>
          <strong>{newOrders.toString().padStart(2, "0")}</strong>
          <small>Pesanan menunggu diproses</small>
        </article>
        <article className="admin-metric-card">
          <span>Pendapatan hari ini</span>
          <strong>{formatIDR(paidToday)}</strong>
          <small>Transaksi berstatus lunas</small>
        </article>
        <article className="admin-metric-card">
          <span>Menu aktif</span>
          <strong>{availableResult.count ?? 0}<small> / {menuResult.count ?? 0}</small></strong>
          <small>Menu yang tersedia untuk dipesan</small>
        </article>
      </section>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <span className="admin-eyebrow">Aktivitas terbaru</span>
            <h2>Pesanan masuk</h2>
          </div>
          <Link className="admin-text-link" href="/admin/kitchen">Buka live kitchen ↗</Link>
        </div>
        {ordersResult.data?.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr><th>Order</th><th>Waktu</th><th>Outlet</th><th>Status</th><th>Total</th></tr>
              </thead>
              <tbody>
                {ordersResult.data.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.reference}</strong></td>
                    <td>{formatAdminDate(order.created_at)}</td>
                    <td>{order.outlet}</td>
                    <td><span className={`admin-status ${order.status}`}>{statusLabels[order.status] ?? order.status}</span></td>
                    <td>{formatIDR(order.total_idr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty-state">
            <span className="admin-empty-icon">✳</span>
            <h3>Belum ada pesanan</h3>
            <p>Pesanan yang tersimpan di database akan muncul di sini.</p>
          </div>
        )}
      </section>
    </>
  );
}
