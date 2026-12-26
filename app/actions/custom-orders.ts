"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { resend } from "@/lib/resend";
import CustomOrderEmail from "@/components/emails/custom-order-email";
import * as React from "react";

export interface CustomOrderItem {
  title: string;
  dimensions?: string;
  color_finish?: string;
  quantity: number;
  unit_price: number;
  specs?: string;
}

export interface CustomOrderRecord {
  id: string;
  order_code: string;
  source: "whatsapp" | "email" | "showroom" | "phone";
  customer_first_name: string;
  customer_last_name: string;
  customer_email: string | null;
  customer_phone: string;
  delivery_address: string;
  billing_info: string | null;
  product_title: string;
  product_specs: string | null;
  dimensions: string | null;
  color_finish: string | null;
  quantity: number;
  items: CustomOrderItem[];
  lead_time: string;
  estimated_delivery_date: string | null;
  total_amount: number;
  required_deposit_amount: number;
  deposit_amount: number;
  remaining_amount: number;
  payment_method: string;
  status:
    | "draft"
    | "deposit_pending"
    | "in_production"
    | "ready"
    | "shipped"
    | "delivered"
    | "cancelled";
  notes: string | null;
  email_sent_at: string | null;
  ad_ref_code: string | null;
  gclid: string | null;
  gbraid: string | null;
  wbraid: string | null;
  utm_source: string | null;
  utm_campaign: string | null;
  google_ads_exported_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomOrderInput {
  source: "whatsapp" | "email" | "showroom" | "phone";
  customer_first_name: string;
  customer_last_name: string;
  customer_email?: string;
  customer_phone: string;
  delivery_address: string;
  billing_info?: string;
  items: CustomOrderItem[];
  product_specs?: string;
  lead_time: string;
  estimated_delivery_date?: string;
  total_amount?: number;
  required_deposit_amount?: number;
  deposit_amount: number;
  payment_method?: string;
  status: CustomOrderRecord["status"];
  notes?: string;
  ad_ref_code?: string;
  gclid?: string;
  sendEmail?: boolean;
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, error: "Oturum açmanız gerekiyor." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { supabase, user: null, error: "Bu işlem için yönetici yetkisi gerekiyor." };
  }

  return { supabase, user, error: null };
}

function extractRefCode(raw?: string | null): string | null {
  if (!raw) return null;
  const match = raw.toUpperCase().match(/YA-[A-Z0-9]{4,8}/);
  return match ? match[0] : raw.trim().toUpperCase() || null;
}

async function resolveAdAttribution(
  supabase: Awaited<ReturnType<typeof createClient>>,
  rawRefCode?: string,
  rawGclid?: string
) {
  const refCode = extractRefCode(rawRefCode);
  const manualGclid = rawGclid?.trim() || null;

  if (!refCode) {
    return {
      ad_ref_code: null,
      gclid: manualGclid,
      gbraid: null,
      wbraid: null,
      utm_source: null,
      utm_campaign: null,
    };
  }

  const { data: session } = await supabase
    .from("ad_click_sessions")
    .select("gclid, gbraid, wbraid, utm_source, utm_campaign")
    .eq("ref_code", refCode)
    .maybeSingle();

  return {
    ad_ref_code: refCode,
    gclid: manualGclid || (session?.gclid as string | null) || null,
    gbraid: (session?.gbraid as string | null) || null,
    wbraid: (session?.wbraid as string | null) || null,
    utm_source: (session?.utm_source as string | null) || null,
    utm_campaign: (session?.utm_campaign as string | null) || null,
  };
}

function generateCustomOrderCode() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `OZL-${yy}${mm}-${rand}`;
}

async function fetchBanks(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data } = await supabase
    .from("settings")
    .select("value")
    .eq("key", "bank_info")
    .single();

  if (!data?.value) return [];
  return Array.isArray(data.value) ? data.value : [data.value];
}

function normalizeItems(rawItems: CustomOrderItem[]): CustomOrderItem[] {
  return (rawItems || [])
    .map((item) => ({
      title: (item.title || "").trim(),
      dimensions: (item.dimensions || "").trim() || undefined,
      color_finish: (item.color_finish || "").trim() || undefined,
      quantity: Math.max(1, Number(item.quantity) || 1),
      unit_price: Math.max(0, Number(item.unit_price) || 0),
      specs: (item.specs || "").trim() || undefined,
    }))
    .filter((item) => item.title.length > 0);
}

function resolveOrderItems(order: CustomOrderRecord): CustomOrderItem[] {
  if (Array.isArray(order.items) && order.items.length > 0) {
    return order.items;
  }
  const qty = Math.max(1, Number(order.quantity) || 1);
  return [
    {
      title: order.product_title,
      dimensions: order.dimensions || undefined,
      color_finish: order.color_finish || undefined,
      quantity: qty,
      unit_price: Number(order.total_amount || 0) / qty,
      specs: order.product_specs || undefined,
    },
  ];
}

async function dispatchCustomOrderEmail(
  supabase: Awaited<ReturnType<typeof createClient>>,
  order: CustomOrderRecord
) {
  if (!order.customer_email?.trim()) {
    return { sent: false, reason: "Müşteri e-posta adresi belirtilmedi." };
  }

  const banks = await fetchBanks(supabase);
  const customerName = `${order.customer_first_name} ${order.customer_last_name}`.trim();
  const remainingAmount = Math.max(
    0,
    Number(order.total_amount || 0) - Number(order.deposit_amount || 0)
  );
  const items = resolveOrderItems(order);

  const { error } = await resend.emails.send({
    from: "Yücel Avize <siparis@yucelavize.com>",
    to: [order.customer_email.trim()],
    bcc: ["siparis@yucelavize.com"],
    subject: `Özel Tasarım Sipariş Formunuz (${order.order_code}) — Yücel Avize`,
    react: React.createElement(CustomOrderEmail, {
      orderCode: order.order_code,
      customerName,
      customerPhone: order.customer_phone,
      deliveryAddress: order.delivery_address,
      items,
      productSpecs: order.product_specs,
      leadTime: order.lead_time,
      estimatedDeliveryDate: order.estimated_delivery_date,
      totalAmount: Number(order.total_amount),
      requiredDepositAmount: Number(order.required_deposit_amount || 0),
      depositAmount: Number(order.deposit_amount),
      remainingAmount,
      paymentMethod: order.payment_method,
      notes: order.notes,
      banks,
    }),
  });

  if (error) {
    console.error("Custom order email send error:", error);
    return { sent: false, reason: "E-posta gönderilirken hata oluştu." };
  }

  await supabase
    .from("custom_orders")
    .update({ email_sent_at: new Date().toISOString() })
    .eq("id", order.id);

  return { sent: true };
}

export async function createCustomOrder(input: CustomOrderInput) {
  const { supabase, user, error: authError } = await requireAdmin();
  if (authError || !user) {
    return { error: authError || "Yetkisiz işlem." };
  }

  const cleanItems = normalizeItems(input.items);

  if (
    !input.customer_first_name?.trim() ||
    !input.customer_last_name?.trim() ||
    !input.customer_phone?.trim() ||
    !input.delivery_address?.trim() ||
    !input.lead_time?.trim() ||
    cleanItems.length === 0
  ) {
    return { error: "Lütfen zorunlu müşteri bilgileri, termin süresi ve en az 1 ürün kalemi girin." };
  }

  const computedTotal = cleanItems.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );
  const totalAmount =
    input.total_amount !== undefined && !Number.isNaN(Number(input.total_amount))
      ? Number(input.total_amount)
      : computedTotal;
  const requiredDepositAmount = Math.max(0, Number(input.required_deposit_amount || 0));
  const depositAmount = Number(input.deposit_amount || 0);

  if (Number.isNaN(totalAmount) || totalAmount < 0) {
    return { error: "Geçerli bir toplam tutar girin." };
  }
  if (Number.isNaN(requiredDepositAmount) || requiredDepositAmount > totalAmount) {
    return { error: "Ödenmesi gereken kapora toplam tutardan büyük olamaz." };
  }
  if (Number.isNaN(depositAmount) || depositAmount < 0 || depositAmount > totalAmount) {
    return { error: "Alınan kapora 0'dan küçük veya toplam tutardan büyük olamaz." };
  }

  const orderCode = generateCustomOrderCode();
  const totalQuantity = cleanItems.reduce((sum, item) => sum + item.quantity, 0);
  const summaryTitle =
    cleanItems.length === 1
      ? cleanItems[0].title
      : `${cleanItems[0].title} (+${cleanItems.length - 1} kalem)`;

  const attribution = await resolveAdAttribution(
    supabase,
    input.ad_ref_code,
    input.gclid
  );

  const { data: created, error } = await supabase
    .from("custom_orders")
    .insert({
      order_code: orderCode,
      source: input.source || "whatsapp",
      customer_first_name: input.customer_first_name.trim(),
      customer_last_name: input.customer_last_name.trim(),
      customer_email: input.customer_email?.trim() || null,
      customer_phone: input.customer_phone.trim(),
      delivery_address: input.delivery_address.trim(),
      billing_info: input.billing_info?.trim() || null,
      product_title: summaryTitle,
      product_specs: input.product_specs?.trim() || null,
      dimensions: cleanItems[0].dimensions || null,
      color_finish: cleanItems[0].color_finish || null,
      quantity: totalQuantity,
      items: cleanItems,
      lead_time: input.lead_time.trim(),
      estimated_delivery_date: input.estimated_delivery_date || null,
      total_amount: totalAmount,
      required_deposit_amount: requiredDepositAmount,
      deposit_amount: depositAmount,
      payment_method: input.payment_method?.trim() || "Havale / EFT",
      status: input.status || "in_production",
      notes: input.notes?.trim() || null,
      ad_ref_code: attribution.ad_ref_code,
      gclid: attribution.gclid,
      gbraid: attribution.gbraid,
      wbraid: attribution.wbraid,
      utm_source: attribution.utm_source,
      utm_campaign: attribution.utm_campaign,
      created_by: user.id,
    })
    .select("*")
    .single();

  if (error || !created) {
    console.error("Create custom order failed:", error);
    return {
      error: error?.message || "Özel sipariş kaydedilemedi.",
    };
  }

  let emailSent = false;
  let emailWarning: string | undefined;

  if (input.sendEmail !== false && created.customer_email) {
    const emailRes = await dispatchCustomOrderEmail(supabase, created as CustomOrderRecord);
    emailSent = emailRes.sent;
    if (!emailRes.sent) emailWarning = emailRes.reason;
  }

  revalidatePath("/admin/custom-orders");
  return {
    success: true,
    id: created.id as string,
    orderCode: created.order_code as string,
    emailSent,
    emailWarning,
  };
}

export async function updateCustomOrder(id: string, input: CustomOrderInput) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  const cleanItems = normalizeItems(input.items);
  if (cleanItems.length === 0) {
    return { error: "En az 1 ürün kalemi girilmelidir." };
  }

  const computedTotal = cleanItems.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0
  );
  const totalAmount =
    input.total_amount !== undefined && !Number.isNaN(Number(input.total_amount))
      ? Number(input.total_amount)
      : computedTotal;
  const requiredDepositAmount = Math.max(0, Number(input.required_deposit_amount || 0));
  const depositAmount = Number(input.deposit_amount || 0);

  if (Number.isNaN(totalAmount) || totalAmount < 0) {
    return { error: "Geçerli bir toplam tutar girin." };
  }
  if (Number.isNaN(requiredDepositAmount) || requiredDepositAmount > totalAmount) {
    return { error: "Ödenmesi gereken kapora toplam tutardan büyük olamaz." };
  }
  if (Number.isNaN(depositAmount) || depositAmount < 0 || depositAmount > totalAmount) {
    return { error: "Alınan kapora 0'dan küçük veya toplam tutardan büyük olamaz." };
  }

  const totalQuantity = cleanItems.reduce((sum, item) => sum + item.quantity, 0);
  const summaryTitle =
    cleanItems.length === 1
      ? cleanItems[0].title
      : `${cleanItems[0].title} (+${cleanItems.length - 1} kalem)`;

  const attribution = await resolveAdAttribution(
    supabase,
    input.ad_ref_code,
    input.gclid
  );

  const { data: updated, error } = await supabase
    .from("custom_orders")
    .update({
      source: input.source || "whatsapp",
      customer_first_name: input.customer_first_name.trim(),
      customer_last_name: input.customer_last_name.trim(),
      customer_email: input.customer_email?.trim() || null,
      customer_phone: input.customer_phone.trim(),
      delivery_address: input.delivery_address.trim(),
      billing_info: input.billing_info?.trim() || null,
      product_title: summaryTitle,
      product_specs: input.product_specs?.trim() || null,
      dimensions: cleanItems[0].dimensions || null,
      color_finish: cleanItems[0].color_finish || null,
      quantity: totalQuantity,
      items: cleanItems,
      lead_time: input.lead_time.trim(),
      estimated_delivery_date: input.estimated_delivery_date || null,
      total_amount: totalAmount,
      required_deposit_amount: requiredDepositAmount,
      deposit_amount: depositAmount,
      payment_method: input.payment_method?.trim() || "Havale / EFT",
      status: input.status,
      notes: input.notes?.trim() || null,
      ad_ref_code: attribution.ad_ref_code,
      gclid: attribution.gclid,
      gbraid: attribution.gbraid,
      wbraid: attribution.wbraid,
      utm_source: attribution.utm_source,
      utm_campaign: attribution.utm_campaign,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    console.error("Update custom order failed:", error);
    return { error: error?.message || "Güncelleme başarısız." };
  }

  let emailSent = false;
  if (input.sendEmail && updated.customer_email) {
    const emailRes = await dispatchCustomOrderEmail(supabase, updated as CustomOrderRecord);
    emailSent = emailRes.sent;
  }

  revalidatePath("/admin/custom-orders");
  revalidatePath(`/admin/custom-orders/${id}`);
  return { success: true, emailSent };
}

export async function resendCustomOrderEmail(id: string) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  const { data: order, error } = await supabase
    .from("custom_orders")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !order) {
    return { error: "Özel sipariş bulunamadı." };
  }

  const emailRes = await dispatchCustomOrderEmail(supabase, order as CustomOrderRecord);
  if (!emailRes.sent) {
    return { error: emailRes.reason || "E-posta gönderilemedi." };
  }

  revalidatePath(`/admin/custom-orders/${id}`);
  return { success: true };
}

export async function deleteCustomOrder(id: string) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  const { error } = await supabase.from("custom_orders").delete().eq("id", id);
  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/custom-orders");
  return { success: true };
}
