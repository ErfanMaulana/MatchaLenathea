"use client";

import { useState } from "react";
import type { MenuItem } from "@/data/menu";
import type { MilkChoice, SugarChoice } from "@/types";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { PhilosophyStrip } from "@/components/PhilosophyStrip";
import { MenuSection } from "@/components/MenuSection";
import { OrderDrawer } from "@/components/OrderDrawer";
import { OutletsAndCatering } from "@/components/OutletsAndCatering";
import { Footer } from "@/components/Footer";
import { useCart } from "@/components/CartProvider";

export function HomeClient({
  items,
  menuError,
}: {
  items: MenuItem[];
  menuError?: string;
}) {
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const { cart, itemCount, addItem } = useCart();
  const strawberryMatcha = items.find((item) => item.id === "strawberry-matcha");

  return (
    <>
      <Navbar itemCount={itemCount} />
      <main>
        <Hero
          disabled={!strawberryMatcha}
          onSelectStrawberry={() => {
            if (strawberryMatcha) setSelectedItem(strawberryMatcha);
          }}
        />
        <PhilosophyStrip />
        <MenuSection
          items={items}
          cart={cart}
          onSelectItem={setSelectedItem}
          statusMessage={menuError}
        />
        <OutletsAndCatering />
      </main>
      <Footer />
      <OrderDrawer
        key={selectedItem?.id ?? "closed"}
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onAdd={(
          item: MenuItem,
          quantity: number,
          milk: MilkChoice,
          sugar: SugarChoice,
        ) => {
          addItem(item, quantity, milk, sugar);
          setSelectedItem(null);
        }}
      />
    </>
  );
}
