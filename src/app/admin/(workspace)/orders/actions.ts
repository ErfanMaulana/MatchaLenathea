"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminClient } from "@/lib/admin";

const orderStatuses = ["new", "processing", "ready", "completed", "cancelled"] as const;
const paymentStatuses = ["unpaid", "paid", "refunded"] as const;

function value(formData: FormData, key: string) {
  const field = formData.get(key);
  return typeof field === "string" ? field.trim() : "";
}

export async function updateOrderStatus(formData: FormData) {
  const id = value(formData, "id");
  const status = value(formData, "status");
  if (!id || !orderStatuses.includes(status as (typeof orderStatuses)[number])) {
    redirect("/admin/kitchen?error=invalid");
  }
  const supabase = await requireAdminClient();
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(`Unable to update order status: ${error.message}`);
  revalidatePath("/admin");
  revalidatePath("/admin/kitchen");
  revalidatePath("/admin/payments");
  revalidatePath("/admin/reports");
  redirect("/admin/kitchen?success=updated");
}

export async function updatePaymentStatus(formData: FormData) {
  const id = value(formData, "id");
  const status = value(formData, "payment_status");
  if (!id || !paymentStatuses.includes(status as (typeof paymentStatuses)[number])) {
    redirect("/admin/payments?error=invalid");
  }
  const supabase = await requireAdminClient();
  const { error } = await supabase
    .from("orders")
    .update({ payment_status: status })
    .eq("id", id);
  if (error) throw new Error(`Unable to update payment status: ${error.message}`);
  revalidatePath("/admin");
  revalidatePath("/admin/payments");
  revalidatePath("/admin/reports");
  redirect("/admin/payments?success=updated");
}
