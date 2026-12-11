import { AdminNotice, AdminPageHeading } from "@/components/admin/AdminShell";
import { updateOrderStatus } from "@/app/admin/(workspace)/orders/actions";
import { formatAdminDate, formatIDR } from "@/lib/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const nextStatuses = [
  { value: "processing", label: "Mulai dibuat" },
  { value: "ready", label: "Siap diambil" },
  { value: "completed", label: "Selesaikan" },
] as const;

export default async function AdminKitchenPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <AdminNotice>Konfigurasi Supabase belum tersedia.</AdminNotice>;

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, reference, status, payment_status, payment_method, total_idr, created_at, outlet, buyer_name, order_type, delivery_address, whatsapp_number, order_items(product_name, quantity, milk, sugar)")
    .in("status", ["new", "processing", "ready"])
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Unable to load kitchen orders.", error);
    return <AdminNotice>Pesanan kitchen tidak dapat dimuat. Periksa koneksi Supabase.</AdminNotice>;
  }

  return (
    <>
      <AdminPageHeading
        title="Live kitchen"
        description="Pantau dan perbarui status pesanan yang sedang berjalan."
        action={<span className="admin-live-pill"><span /> Pesanan aktif</span>}
      />
      {params.error === "invalid" && <AdminNotice>Status pesanan tidak valid.</AdminNotice>}
      {params.success === "updated" && <AdminNotice tone="success">Status pesanan berhasil diperbarui.</AdminNotice>}
      {orders.length ? (
        <section className="admin-kitchen-grid">
          {orders.map((order) => {
            const nextStatus =
              order.status === "new"
                ? nextStatuses[0]
                : order.status === "processing"
                  ? nextStatuses[1]
                  : nextStatuses[2];
            const readyLabel = order.order_type === "delivery" ? "Siap diantar" : "Siap diambil";
            return (
              <article className="admin-order-card" key={order.id}>
                <header className="admin-order-card-header">
                  <div><span className="admin-eyebrow">{formatAdminDate(order.created_at)}</span><h2>{order.reference}</h2></div>
                  <span className={`admin-status ${order.status}`}>{order.status === "new" ? "Baru" : order.status === "processing" ? "Diproses" : readyLabel}</span>
                </header>
                <div className="admin-order-meta">
                  <span>{order.order_type === "delivery" ? "Delivery Order" : order.outlet}</span>
                  <span>{order.payment_status === "paid" ? "Lunas" : "Belum lunas"} · {order.payment_method}</span>
                </div>
                {order.buyer_name && <p className="admin-order-customer">{order.buyer_name}</p>}
                {order.order_type === "delivery" && (
                  <address className="admin-order-contact">
                    <span>{order.delivery_address}</span>
                    <span>WhatsApp: {order.whatsapp_number}</span>
                  </address>
                )}
                <ul className="admin-order-items">
                  {order.order_items.map((item, index) => (
                    <li key={`${order.id}-${index}`}>
                      <strong>{item.quantity}×</strong>
                      <span>{item.product_name}<small>{[item.milk, item.sugar].filter(Boolean).join(" · ")}</small></span>
                    </li>
                  ))}
                </ul>
                <footer className="admin-order-card-footer">
                  <strong>{formatIDR(order.total_idr)}</strong>
                  <form action={updateOrderStatus}>
                    <input type="hidden" name="id" value={order.id} />
                    <input type="hidden" name="status" value={nextStatus.value} />
                    <button className="admin-button" type="submit">
                      {order.status === "processing" ? readyLabel : nextStatus.label} →
                    </button>
                  </form>
                </footer>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="admin-empty-state admin-panel">
          <span className="admin-empty-icon">✳</span>
          <h3>Kitchen sedang tenang</h3>
          <p>Pesanan aktif dari database akan muncul di sini.</p>
        </div>
      )}
    </>
  );
}
