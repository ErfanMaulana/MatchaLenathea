"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { formatIDR } from "@/lib/format";
import { MenuRowActions, type MenuRow } from "./MenuRowActions";

export function AdminMenuList({
  items,
  categoryLabels,
  initialQuery,
  initialCategory,
}: {
  items: MenuRow[];
  categoryLabels: Record<string, string>;
  initialQuery: string;
  initialCategory: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const router = useRouter();
  const categories = Object.entries(categoryLabels).map(([value, label]) => ({ value, label }));

  const filteredItems = useMemo(() => {
    const searchTerm = query.trim().toLowerCase();

    return items.filter((item) => {
      if (category && item.category !== category) return false;
      if (!searchTerm) return true;

      const searchableText = [
        item.name,
        item.menu_number,
        `#${item.menu_number}`,
        item.badge ?? "",
        categoryLabels[item.category] ?? item.category,
      ].join(" ").toLowerCase();

      return searchableText.includes(searchTerm);
    });
  }, [category, categoryLabels, items, query]);

  function syncFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const searchParams = new URLSearchParams();
    if (query.trim()) searchParams.set("q", query.trim());
    if (category) searchParams.set("category", category);

    const queryString = searchParams.toString();
    router.replace(queryString ? `/admin/menu?${queryString}` : "/admin/menu", {
      scroll: false,
    });
  }

  return (
    <>
      <div className="admin-panel-heading">
        <div>
          <span className="admin-eyebrow">
            {filteredItems.length === items.length
              ? `${items.length} item`
              : `${filteredItems.length} dari ${items.length} item`}
          </span>
          <h2>Semua menu</h2>
        </div>
        <form className="admin-filter-form" onSubmit={syncFilters}>
          <input
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Cari menu"
            placeholder="Cari menu..."
          />
          <select
            name="category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter kategori"
          >
            <option value="">Semua kategori</option>
            {categories.map((option) => (
              <option value={option.value} key={option.value}>{option.label}</option>
            ))}
          </select>
          {/* <button type="submit" className="admin-button secondary">Filter</button> */}
        </form>
      </div>
      {filteredItems.length ? (
        <div className="admin-table-wrap">
          <table className="admin-table admin-menu-table">
            <thead>
              <tr><th>Menu</th><th>Kategori</th><th>Harga</th><th>Matcha</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="admin-menu-name">
                      {item.image_path ? (
                        <Image src={item.image_path} alt="" width={50} height={50} unoptimized />
                      ) : (
                        <span className="admin-image-placeholder">ML</span>
                      )}
                      <span>
                        <strong>{item.name}</strong>
                        <small>#{item.menu_number} {item.badge ? `· ${item.badge}` : ""}</small>
                      </span>
                    </div>
                  </td>
                  <td>{categoryLabels[item.category] ?? item.category}</td>
                  <td>{formatIDR(item.price_idr)}</td>
                  <td>{item.matcha_level}/5</td>
                  <td>
                    <span className={`admin-status ${item.is_available ? "ready" : "cancelled"}`}>
                      {item.is_available ? "Tersedia" : "Habis"}
                    </span>
                  </td>
                  <td><MenuRowActions item={item} categories={categories} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="admin-empty-state">
          <h3>Menu tidak ditemukan</h3>
          <p>Ubah pencarian atau tambahkan item menu baru.</p>
        </div>
      )}
    </>
  );
}
