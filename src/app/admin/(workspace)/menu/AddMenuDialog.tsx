"use client";

import { useRef } from "react";
import { createMenuItem } from "./actions";

export function AddMenuDialog({
  categories,
}: {
  categories: { value: string; label: string }[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        className="admin-button"
        type="button"
        onClick={() => dialogRef.current?.showModal()}
      >
        + Tambah menu
      </button>
      <dialog
        className="admin-menu-dialog"
        ref={dialogRef}
        aria-labelledby="admin-add-menu-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="admin-menu-dialog-header">
          <div>
            <span className="admin-eyebrow">Menu baru</span>
            <h2 id="admin-add-menu-title">Tambah menu</h2>
          </div>
          <button
            className="admin-dialog-close"
            type="button"
            aria-label="Tutup form tambah menu"
            onClick={() => dialogRef.current?.close()}
          >
            ×
          </button>
        </div>
        <form action={createMenuItem} className="admin-form-grid">
          <label>Nama menu<input name="name" required maxLength={100} /></label>
          <label>Nomor menu<input name="menu_number" required pattern="\d{2,3}" placeholder="13" /></label>
          <label>Kategori<select name="category" defaultValue="drink">{categories.map((category) => <option value={category.value} key={category.value}>{category.label}</option>)}</select></label>
          <label>Harga (IDR)<input name="price_idr" type="number" min="1" step="1000" required /></label>
          <label>Tingkat matcha (1–5)<input name="matcha_level" type="number" min="1" max="5" defaultValue="3" required /></label>
          <label>Badge<input name="badge" maxLength={60} placeholder="Best seller (opsional)" /></label>
          <label className="admin-form-wide">Deskripsi<input name="description" maxLength={300} /></label>
          <label className="admin-form-wide">Path gambar<input name="image_path" placeholder="/menu/nama-file.png" required /></label>
          <label>Ketersediaan<select name="is_available" defaultValue="true"><option value="true">Tersedia</option><option value="false">Tidak tersedia</option></select></label>
          <div className="admin-menu-dialog-actions">
            <button
              className="admin-button secondary"
              type="button"
              onClick={() => dialogRef.current?.close()}
            >
              Batal
            </button>
            <button className="admin-button" type="submit">Simpan menu</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
