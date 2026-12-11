"use client";

import { useRef } from "react";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { deleteMenuItem, updateMenuItem } from "./actions";

export type MenuRow = {
  id: string;
  name: string;
  menu_number: string;
  description: string;
  category: string;
  matcha_level: number;
  price_idr: number;
  badge: string | null;
  image_path: string;
  is_available: boolean;
};

export function MenuRowActions({
  item,
  categories,
}: {
  item: MenuRow;
  categories: { value: string; label: string }[];
}) {
  const actionMenuRef = useRef<HTMLDetailsElement>(null);
  const editDialogRef = useRef<HTMLDialogElement>(null);

  function openEditDialog() {
    if (actionMenuRef.current) actionMenuRef.current.open = false;
    editDialogRef.current?.showModal();
  }

  return (
    <>
      <details className="admin-row-actions" ref={actionMenuRef}>
        <summary aria-label={`Aksi untuk ${item.name}`} title="Aksi">
          <span aria-hidden="true">⋮</span>
        </summary>
        <div className="admin-row-action-menu">
          <button className="admin-row-action-item" type="button" onClick={openEditDialog}>
            Edit detail
          </button>
          <form action={deleteMenuItem}>
            <input type="hidden" name="id" value={item.id} />
            <ConfirmSubmitButton
              className="admin-row-action-item danger"
              message={`Hapus ${item.name} dari menu?`}
            >
              Hapus
            </ConfirmSubmitButton>
          </form>
        </div>
      </details>

      <dialog
        className="admin-menu-dialog"
        ref={editDialogRef}
        aria-labelledby={`edit-menu-title-${item.id}`}
      >
        <div className="admin-menu-dialog-header">
          <div>
            <span className="admin-eyebrow">Perbarui menu</span>
            <h2 id={`edit-menu-title-${item.id}`}>Edit detail</h2>
          </div>
          <button
            className="admin-dialog-close"
            type="button"
            aria-label={`Tutup edit ${item.name}`}
            onClick={() => editDialogRef.current?.close()}
          >
            ×
          </button>
        </div>
        <form action={updateMenuItem} className="admin-edit-form">
          <input type="hidden" name="id" value={item.id} />
          <label>Nama<input name="name" defaultValue={item.name} required /></label>
          <label>Kategori<select name="category" defaultValue={item.category}>{categories.map((category) => <option value={category.value} key={category.value}>{category.label}</option>)}</select></label>
          <label>Harga<input name="price_idr" type="number" min="1" defaultValue={item.price_idr} required /></label>
          <label>Matcha<input name="matcha_level" type="number" min="1" max="5" defaultValue={item.matcha_level} required /></label>
          <label>Badge<input name="badge" defaultValue={item.badge ?? ""} /></label>
          <label>Deskripsi<input name="description" defaultValue={item.description} /></label>
          <label>Path gambar<input name="image_path" defaultValue={item.image_path} required /></label>
          <label>Ketersediaan<select name="is_available" defaultValue={String(item.is_available)}><option value="true">Tersedia</option><option value="false">Tidak tersedia</option></select></label>
          <div className="admin-menu-dialog-actions">
            <button
              className="admin-button secondary"
              type="button"
              onClick={() => editDialogRef.current?.close()}
            >
              Batal
            </button>
            <button className="admin-button" type="submit">Simpan perubahan</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
