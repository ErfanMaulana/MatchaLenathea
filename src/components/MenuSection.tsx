"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { menuItems as allMenuItems, type MenuItem } from "@/data/menu";
import type { CartItem } from "@/types";
import { Icon } from "@/components/Icons";
import { formatCompactPrice } from "@/lib/order";

type Filter = "all" | "drink" | "cake" | "cookie" | "dessert";

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "drink", label: "Drinks" },
  { id: "cake", label: "Cakes" },
  { id: "cookie", label: "Cookies" },
  { id: "dessert", label: "Dessert" },
];

function MenuCard({
  item,
  quantity,
  onSelect,
}: {
  item: MenuItem;
  quantity: number;
  onSelect: () => void;
}) {
  return (
    <article className="menu-card">
      <div className="menu-card-art-wrap">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            sizes="(max-width: 760px) 45vw, (max-width: 1050px) 30vw, 23vw"
          />
        ) : (
          <div className="menu-card-image-placeholder" aria-hidden="true">Matcha Lenathea</div>
        )}
      </div>
      <div className="menu-card-body">
        <div className="matcha-level" aria-label={`Matcha level ${item.level} out of 5`}>
          <span>Matcha level</span>
          <span className="level-dots" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <i
                className={index < item.level ? "level-dot active" : "level-dot"}
                key={index}
              />
            ))}
          </span>
        </div>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        <div className="menu-card-footer">
          <strong className="price">{formatCompactPrice(item.price)}</strong>
          <button className="add-button" onClick={onSelect} aria-label={`Customize ${item.name}`}>
            <Icon name="plus" width={15} height={15} />
            {quantity > 0 ? `Add · ${quantity}` : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}

export function MenuSection({
  items = allMenuItems,
  cart,
  onSelectItem,
  statusMessage,
}: {
  items?: MenuItem[];
  cart: CartItem[];
  onSelectItem: (item: MenuItem) => void;
  statusMessage?: string;
}) {
  const [activeFilter, setActiveFilter] = useState<Filter>("all");
  const visibleItems = useMemo(
    () =>
      activeFilter === "all"
        ? items
        : items.filter((item) => item.category === activeFilter),
    [activeFilter, items],
  );

  return (
    <section className="menu-section section-wrap" id="our-menu">
      <div className="section-heading menu-heading">
        <div>
          <span className="eyebrow">The matcha menu</span>
          <h2>Find your matcha.</h2>
          <p>From a bright first sip to something sweet. Find the matcha level that feels right for you.</p>
        </div>
        {statusMessage && <p className="menu-data-error" role="status">{statusMessage}</p>}
      </div>

      <div className="menu-filters" role="group" aria-label="Filter menu by category">
        {filters.map((filter) => (
          <button
            className={activeFilter === filter.id ? "filter-button active" : "filter-button"}
            key={filter.id}
            onClick={() => setActiveFilter(filter.id)}
            aria-pressed={activeFilter === filter.id}
          >
            {filter.label}
            {filter.id === "all" && <span>{items.length}</span>}
          </button>
        ))}
      </div>

      <div className="menu-grid">
        {visibleItems.map((item) => (
          <MenuCard
            key={item.id}
            item={item}
            quantity={cart
              .filter((line) => line.menuId === item.id)
              .reduce((total, line) => total + line.quantity, 0)}
            onSelect={() => onSelectItem(item)}
          />
        ))}
        {visibleItems.length === 0 && !statusMessage && (
          <p className="menu-empty-message">No items are currently available in this category.</p>
        )}
      </div>
      <div className="menu-bottom-note">
        <Icon name="spark" width={17} height={17} />
        Made fresh when you order. Good things are worth a little wait.
      </div>
    </section>
  );
}
