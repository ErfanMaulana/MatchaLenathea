"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminClient } from "@/lib/admin";

const categories = ["drink", "cake", "cookie", "dessert"] as const;

function isMenuCategory(value: string): value is (typeof categories)[number] {
  return (categories as readonly string[]).includes(value);
}

function textValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function menuPayload(formData: FormData) {
  const name = textValue(formData, "name");
  const category = textValue(formData, "category");
  const price = Number(textValue(formData, "price_idr"));
  const level = Number(textValue(formData, "matcha_level"));
  const imagePath = textValue(formData, "image_path");
  if (
    !name ||
    !imagePath.startsWith("/menu/") ||
    imagePath.includes("..") ||
    !isMenuCategory(category) ||
    !Number.isInteger(price) ||
    price < 1 ||
    !Number.isInteger(level) ||
    level < 1 ||
    level > 5
  ) {
    redirect("/admin/menu?error=invalid");
  }
  return {
    name,
    description: textValue(formData, "description"),
    category,
    price_idr: price,
    matcha_level: level,
    image_path: imagePath,
    badge: textValue(formData, "badge") || null,
    is_available: textValue(formData, "is_available") !== "false",
  };
}

export async function createMenuItem(formData: FormData) {
  const menuNumber = textValue(formData, "menu_number");
  const payload = menuPayload(formData);
  if (!/^\d{2,3}$/.test(menuNumber)) redirect("/admin/menu?error=invalid");

  const supabase = await requireAdminClient();
  const slug = payload.name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug) redirect("/admin/menu?error=invalid");
  const id = `${menuNumber}-${slug}`;
  const { error } = await supabase.from("menu_items").insert({
    ...payload,
    id,
    menu_number: menuNumber,
    art: "classic",
  });
  if (error) throw new Error(`Unable to create menu item: ${error.message}`);
  revalidatePath("/admin/menu");
  revalidatePath("/");
  redirect("/admin/menu?success=created");
}

export async function updateMenuItem(formData: FormData) {
  const id = textValue(formData, "id");
  if (!id) redirect("/admin/menu?error=invalid");
  const payload = menuPayload(formData);
  const supabase = await requireAdminClient();
  const { error } = await supabase.from("menu_items").update(payload).eq("id", id);
  if (error) throw new Error(`Unable to update menu item: ${error.message}`);
  revalidatePath("/admin/menu");
  revalidatePath("/");
  redirect("/admin/menu?success=updated");
}

export async function deleteMenuItem(formData: FormData) {
  const id = textValue(formData, "id");
  if (!id) redirect("/admin/menu?error=invalid");
  const supabase = await requireAdminClient();
  const { error } = await supabase.from("menu_items").delete().eq("id", id);
  if (error) throw new Error(`Unable to delete menu item: ${error.message}`);
  revalidatePath("/admin/menu");
  revalidatePath("/");
  redirect("/admin/menu?success=deleted");
}
