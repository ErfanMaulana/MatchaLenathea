import { Suspense } from "react";
import { HomeClient } from "@/components/HomeClient";
import { menuItems, type MenuCategory } from "@/data/menu";
import type { MenuItem } from "@/data/menu";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const menuCategories: ReadonlySet<string> = new Set([
  "drink",
  "cake",
  "cookie",
  "dessert",
]);

function isMenuCategory(value: string): value is MenuCategory {
  return menuCategories.has(value);
}

export default function Home() {
  return (
    <Suspense fallback={<HomeClient items={menuItems} />}>
      <Storefront />
    </Suspense>
  );
}

async function Storefront() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <HomeClient items={menuItems} />;

  const { data, error } = await supabase
    .from("menu_items")
    .select("id, menu_number, name, description, category, matcha_level, price_idr, art, image_path")
    .eq("is_available", true)
    .order("menu_number");

  if (error) {
    console.error("Unable to load public menu.", error);
    return (
      <HomeClient
        items={[]}
        menuError="Menu sedang tidak dapat dimuat. Silakan coba kembali nanti."
      />
    );
  }

  return (
    <HomeClient
      items={(data ?? []).map((item) => {
        if (!isMenuCategory(item.category)) {
          throw new Error(`Unknown menu category in database: ${item.category}`);
        }
        return {
          id: item.id,
          number: item.menu_number,
          name: item.name,
          description: item.description,
          category: item.category as MenuCategory,
          level: item.matcha_level,
          price: item.price_idr,
          art: item.art,
          image:
            item.image_path.startsWith("/menu/") &&
            !item.image_path.includes("..")
              ? item.image_path
              : "",
        } satisfies MenuItem;
      })}
    />
  );
}
