"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { Icon } from "@/components/Icons";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { AdminNotice } from "@/components/admin/AdminShell";

export function AdminLoginForm({
  initialError,
  configured,
}: {
  initialError: string;
  configured: boolean;
}) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(initialError);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (!email || !password) {
      setErrorMessage("Masukkan email dan kata sandi.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMessage("Supabase belum dikonfigurasi. Ikuti langkah setup di README.");
      return;
    }

    setPending(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setPending(false);

    if (error) {
      setErrorMessage("Email atau kata sandi tidak valid.");
      return;
    }
    router.replace("/admin");
    router.refresh();
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-brand"><BrandLogo /></div>
        <span className="admin-login-kicker">Welcome back</span>
        <h1>Masuk ke admin.</h1>
        <p className="admin-login-description">
          Kelola menu, pesanan, dan laporan outlet Anda.
        </p>
        {!configured && (
          <AdminNotice>
            Supabase belum dikonfigurasi. Tambahkan project URL dan publishable
            key di <code>.env.local</code> untuk mengaktifkan login.
          </AdminNotice>
        )}
        {errorMessage && <AdminNotice>{errorMessage}</AdminNotice>}
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Email</label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="username"
            placeholder="nama@perusahaan.com"
            required
            disabled={!configured || pending}
          />
          <label htmlFor="admin-password">Kata sandi</label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            required
            disabled={!configured || pending}
          />
          <button type="submit" className="admin-primary-button" disabled={!configured || pending}>
            {pending ? "Memverifikasi..." : "Masuk"}
            <Icon name="arrow" width={16} height={16} />
          </button>
        </form>
        <p className="admin-login-footnote">
          Akun admin dibuat melalui Supabase Auth. Pendaftaran publik dinonaktifkan.
        </p>
        <Link className="admin-home-link" href="/">Kembali ke storefront</Link>
      </section>
    </main>
  );
}
