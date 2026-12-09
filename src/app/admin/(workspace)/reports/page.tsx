import { AdminNotice, AdminPageHeading } from "@/components/admin/AdminShell";
import { PrintReportButton } from "@/components/admin/PrintReportButton";
import { formatIDR } from "@/lib/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function AdminReportsPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <AdminNotice>Konfigurasi Supabase belum tersedia.</AdminNotice>;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, reference, total_idr, payment_status, created_at, outlet")
    .gte("created_at", monthStart.toISOString())
    .order("created_at", { ascending: true });
  if (error) {
    console.error("Unable to load finance report.", error);
    return <AdminNotice>Laporan keuangan tidak dapat dimuat. Periksa koneksi Supabase.</AdminNotice>;
  }

  const paidOrders = orders.filter((order) => order.payment_status === "paid");
  const refundedOrders = orders.filter((order) => order.payment_status === "refunded");
  const revenue = paidOrders.reduce((sum, order) => sum + order.total_idr, 0);
  const refunded = refundedOrders.reduce((sum, order) => sum + order.total_idr, 0);
  const averageOrder = paidOrders.length ? Math.round(revenue / paidOrders.length) : 0;
  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    date.setHours(0, 0, 0, 0);
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + 1);
    const total = paidOrders
      .filter((order) => {
        const orderDate = new Date(order.created_at);
        return orderDate >= date && orderDate < nextDate;
      })
      .reduce((sum, order) => sum + order.total_idr, 0);
    return { label: new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", timeZone: "Asia/Jakarta" }).format(date), total };
  });
  const maxDailyRevenue = Math.max(...lastSevenDays.map((day) => day.total), 1);

  return (
    <>
      <AdminPageHeading
        title="Laporan keuangan"
        description={`Ringkasan transaksi ${new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(now)}.`}
        action={<PrintReportButton />}
      />
      <section className="admin-metric-grid">
        <article className="admin-metric-card"><span>Pendapatan bersih</span><strong>{formatIDR(revenue - refunded)}</strong><small>{paidOrders.length} transaksi lunas · bulan ini</small></article>
        <article className="admin-metric-card"><span>Rata-rata transaksi</span><strong>{formatIDR(averageOrder)}</strong><small>Nilai rata-rata pesanan lunas</small></article>
        <article className="admin-metric-card"><span>Pengembalian dana</span><strong>{formatIDR(refunded)}</strong><small>{refundedOrders.length} transaksi refund</small></article>
      </section>
      <section className="admin-report-grid">
        <article className="admin-panel">
          <div className="admin-panel-heading"><div><span className="admin-eyebrow">7 hari terakhir</span><h2>Pendapatan harian</h2></div></div>
          <div className="admin-chart" role="img" aria-label="Grafik pendapatan tujuh hari terakhir">
            {lastSevenDays.map((day) => (
              <div className="admin-chart-column" key={day.label}>
                <strong>{day.total ? formatIDR(day.total) : "—"}</strong>
                <div className="admin-chart-track"><span style={{ height: `${Math.max((day.total / maxDailyRevenue) * 100, day.total ? 8 : 2)}%` }} /></div>
                <small>{day.label}</small>
              </div>
            ))}
          </div>
        </article>
        <article className="admin-panel admin-report-summary">
          <span className="admin-eyebrow">Ringkasan periode</span>
          <h2>Transparan dan real-time</h2>
          <p>Angka dihitung dari transaksi bulan ini yang berstatus lunas. Nilai refund dikurangkan dari pendapatan bersih.</p>
          <dl><div><dt>Pesanan bulan ini</dt><dd>{orders.length}</dd></div><div><dt>Transaksi lunas</dt><dd>{paidOrders.length}</dd></div><div><dt>Pendapatan kotor</dt><dd>{formatIDR(revenue)}</dd></div></dl>
        </article>
      </section>
      <p className="admin-report-footnote">Data ini menampilkan transaksi yang tersimpan di Supabase. Tombol cetak dapat digunakan untuk menyimpan laporan sebagai PDF.</p>
    </>
  );
}
