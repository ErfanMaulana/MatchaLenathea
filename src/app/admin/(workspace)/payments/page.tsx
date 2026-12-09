import { AdminNotice, AdminPageHeading } from "@/components/admin/AdminShell";
import { updatePaymentStatus } from "@/app/admin/(workspace)/orders/actions";
import { formatAdminDate, formatIDR } from "@/lib/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const paymentLabels: Record<string, string> = {
  unpaid: "Belum dibayar",
  paid: "Lunas",
  refunded: "Dikembalikan",
};

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <AdminNotice>Konfigurasi Supabase belum tersedia.</AdminNotice>;

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, reference, status, payment_status, payment_method, total_idr, created_at, outlet")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) {
    console.error("Unable to load payment history.", error);
    return <AdminNotice>Riwayat pembayaran tidak dapat dimuat. Periksa koneksi Supabase.</AdminNotice>;
  }
  const paidTotal = orders
    .filter((order) => order.payment_status === "paid")
    .reduce((total, order) => total + order.total_idr, 0);

  return (
    <>
      <AdminPageHeading
        title="Riwayat pembayaran"
        description="Periksa status pembayaran dan metode transaksi pelanggan."
      />
      {params.error === "invalid" && <AdminNotice>Status pembayaran tidak valid.</AdminNotice>}
      {params.success === "updated" && <AdminNotice tone="success">Status pembayaran berhasil diperbarui.</AdminNotice>}
      <section className="admin-metric-grid compact">
        <article className="admin-metric-card"><span>Total transaksi</span><strong>{orders.length}</strong><small>Pesanan terbaru</small></article>
        <article className="admin-metric-card"><span>Pembayaran terverifikasi</span><strong>{formatIDR(paidTotal)}</strong><small>Jumlah pada daftar di bawah</small></article>
      </section>
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div><span className="admin-eyebrow">Maksimal 200 terbaru</span><h2>Semua transaksi</h2></div>
        </div>
        {orders.length ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Order</th><th>Tanggal</th><th>Outlet</th><th>Metode</th><th>Total</th><th>Status bayar</th><th>Aksi</th></tr></thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td><strong>{order.reference}</strong><small className="admin-cell-subtitle">{order.status}</small></td>
                    <td>{formatAdminDate(order.created_at)}</td>
                    <td>{order.outlet}</td>
                    <td>{order.payment_method}</td>
                    <td>{formatIDR(order.total_idr)}</td>
                    <td><span className={`admin-status ${order.payment_status}`}>{paymentLabels[order.payment_status] ?? order.payment_status}</span></td>
                    <td>
                      {order.payment_status === "unpaid" && (
                        <form action={updatePaymentStatus}>
                          <input type="hidden" name="id" value={order.id} />
                          <input type="hidden" name="payment_status" value="paid" />
                          <button className="admin-text-button" type="submit">Tandai lunas</button>
                        </form>
                      )}
                      {order.payment_status === "paid" && (
                        <form action={updatePaymentStatus}>
                          <input type="hidden" name="id" value={order.id} />
                          <input type="hidden" name="payment_status" value="refunded" />
                          <button className="admin-text-button" type="submit">Refund</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty-state"><h3>Belum ada transaksi</h3><p>Riwayat pesanan tersimpan akan tampil di halaman ini.</p></div>
        )}
      </section>
    </>
  );
}
