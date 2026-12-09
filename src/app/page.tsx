"use client";

import { useState } from "react";
import { menuItems, type MenuItem } from "@/data/menu";
import type { MilkChoice, SugarChoice } from "@/types";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { PhilosophyStrip } from "@/components/PhilosophyStrip";
import { MenuSection } from "@/components/MenuSection";
import { OrderDrawer } from "@/components/OrderDrawer";
import { OutletsAndCatering } from "@/components/OutletsAndCatering";
import { Footer } from "@/components/Footer";
import { useCart } from "@/components/CartProvider";

export default function Home() {
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const { cart, itemCount, addItem } = useCart();

  return (
    <>
      <Navbar itemCount={itemCount} />
      <main>
        <Hero onSelectStrawberry={() => setSelectedItem(menuItems[1])} />
        <PhilosophyStrip />
        <MenuSection
          items={menuItems}
          cart={cart}
          onSelectItem={setSelectedItem}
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
