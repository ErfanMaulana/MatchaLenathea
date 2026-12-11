import type { MenuCategory } from "@/data/menu";

export type MilkChoice = "fresh" | "oat";
export type SugarChoice = "100" | "50" | "0";
export type OrderType = "onsite" | "delivery";
export type PaymentMethod = "QRIS" | "Cash";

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

export type CheckoutOrderDetails = {
  buyerName: string;
  orderType: OrderType;
  outlet: string;
  deliveryAddress: string | null;
  whatsappNumber: string | null;
  paymentMethod: PaymentMethod;
};

export type OrderConfirmation = CheckoutOrderDetails & {
  reference: string;
  items: CartItem[];
  total: number;
};
