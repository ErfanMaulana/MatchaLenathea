"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

const navigation = [
  { href: "/admin", number: "01", label: "Dashboard" },
  { href: "/admin/menu", number: "02", label: "Kelola Menu" },
  { href: "/admin/payments", number: "03", label: "Riwayat Pembayaran" },
  { href: "/admin/kitchen", number: "04", label: "Live Kitchen" },
  { href: "/admin/reports", number: "05", label: "Laporan Keuangan" },
];

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setLogoutError("Konfigurasi Supabase belum tersedia.");
      return;
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      setLogoutError("Tidak dapat keluar. Silakan coba lagi.");
      return;
    }
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand"><BrandLogo /></div>
        <div className="admin-nav-label">Workspace admin</div>
        <nav className="admin-nav" aria-label="Admin workspace">
          {navigation.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                className={active ? "admin-nav-link active" : "admin-nav-link"}
                href={item.href}
                key={item.href}
                aria-current={active ? "page" : undefined}
              >
                <span>{item.number}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <span>2 outlet · Jakarta</span>
          <small>Data tersimpan di Supabase</small>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <span className="admin-breadcrumb">Admin / {navigation.find((item) =>
            item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href),
          )?.label ?? "Workspace"}</span>
          <div className="admin-account">
            <span className="admin-avatar" aria-hidden="true">
              {email.slice(0, 1).toUpperCase()}
            </span>
            <span className="admin-account-email">{email}</span>
            <button type="button" className="admin-logout" onClick={handleSignOut}>
              Keluar
            </button>
          </div>
        </header>
        {logoutError && <p className="admin-inline-error" role="alert">{logoutError}</p>}
        {children}
      </div>
    </div>
  );
}

export function AdminPageHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="admin-page-heading">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

export function AdminNotice({
  children,
  tone = "error",
}: {
  children: ReactNode;
  tone?: "error" | "info" | "success";
}) {
  return <p className={`admin-notice ${tone}`} role={tone === "error" ? "alert" : "status"}>{children}</p>;
}
