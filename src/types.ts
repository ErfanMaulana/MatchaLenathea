import type { MenuCategory } from "@/data/menu";

export type MilkChoice = "fresh" | "oat";
export type SugarChoice = "100" | "50" | "0";

export type CartItem = {
  id: string;
  menuId: string;
  quantity: number;
  milk: MilkChoice;
  sugar: SugarChoice;
  name: string;
  number: string;
  category: MenuCategory;
  price: number;
  image: string;
};

export type OrderConfirmation = {
  reference: string;
  outlet: string;
  items: CartItem[];
  total: number;
};
