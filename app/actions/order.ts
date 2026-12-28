"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { resend } from "@/lib/resend";
import OrderConfirmationEmail from "@/components/emails/order-confirmation";
import AdminNewOrderEmail from "@/components/emails/admin-new-order";
import { WelcomeEmail } from "@/components/emails/welcome-email";
import {
  calculateShipEntegraRates,
  estimateOrderPackage,
} from "@/lib/shipentegra";
import { calculateCustomsVat, getCountryByCode } from "@/lib/data/countries";
import * as React from "react";

export interface CreateOrderItemInput {
  productId: string;
  quantity: number;
  color?: string;
}

export interface InvoiceInfoInput {
  type: "individual" | "corporate";
  tcNo?: string;
  companyName?: string;
  taxOffice?: string;
  taxNumber?: string;
}

export interface ShippingRecipientInput {
  name: string;
  address1: string;
  address2?: string;
  city: string;
  state?: string;
  zipCode: string;
  country: string;
  phone?: string;
  email?: string;
}

export interface CreateOrderInput {
  items: CreateOrderItemInput[];
  couponCode?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  billingAddress: string;
  shippingCountry?: string;
  shippingCarrier?: string | null;
  shippingRecipient?: ShippingRecipientInput;
  invoiceInfo?: InvoiceInfoInput;
  acceptedLegal: boolean;
  sendWelcomeEmail?: boolean;
  gclid?: string | null;
  gbraid?: string | null;
  wbraid?: string | null;
}

export async function createOrder(input: CreateOrderInput) {
  if (!input.acceptedLegal) {
    return {
      error:
        "Siparişi tamamlamak için Ön Bilgilendirme Formu ve Mesafeli Satış Sözleşmesi'ni onaylamanız gerekir.",
    };
  }

  if (!input.items || input.items.length === 0) {
    return { error: "Sepetinizde ürün bulunmamaktadır." };
  }

  if (!input.customerEmail?.trim() || !input.customerName?.trim() || !input.shippingAddress?.trim()) {
    return { error: "Lütfen tüm zorunlu teslimat ve iletişim bilgilerini doldurun." };
  }

  // Validate corporate invoice fields if selected
  if (input.invoiceInfo?.type === "corporate") {
    if (
      !input.invoiceInfo.companyName?.trim() ||
      !input.invoiceInfo.taxOffice?.trim() ||
      !input.invoiceInfo.taxNumber?.trim()
    ) {
      return {
        error: "Kurumsal fatura için Firma Ünvanı, Vergi Dairesi ve Vergi Numarası zorunludur.",
      };
    }
  }

  // Validate positive integer quantities
  for (const item of input.items) {
    if (!item.productId || !Number.isInteger(item.quantity) || item.quantity <= 0) {
      return { error: "Geçersiz ürün miktarı." };
    }
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 1. Fetch authoritative product prices, stock & variations from DB
  const uniqueProductIds = [...new Set(input.items.map((i) => i.productId))];
  const { data: dbProducts, error: productsError } = await supabase
    .from("products")
    .select("id, sku, name, price, discounted_price, stock, images, features")
    .in("id", uniqueProductIds);

  if (productsError || !dbProducts) {
    console.error("Server order product fetch error:", productsError);
    return { error: "Ürün bilgileri doğrulanırken bir hata oluştu." };
  }

  // Fetch active campaign for authoritative dynamic pricing
  const { data: activeCampaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  const productMap = new Map(dbProducts.map((p) => [p.id, p]));

  // Check aggregate stock per product (handles same product in multiple colors)
  const qtyByProduct = new Map<string, number>();
  for (const item of input.items) {
    qtyByProduct.set(
      item.productId,
      (qtyByProduct.get(item.productId) || 0) + item.quantity
    );
  }

  for (const [productId, totalQty] of qtyByProduct.entries()) {
    const dbProduct = productMap.get(productId);
    if (!dbProduct) {
      return { error: "Sepetinizdeki bir ürün artık mevcut değil." };
    }
    if (dbProduct.stock < totalQty) {
      return {
        error: `"${dbProduct.name}" ürünü için yeterli stok bulunmamaktadır (Kalan stok: ${dbProduct.stock}).`,
      };
    }
  }

  // 1.5 Validate variations on the server against authoritative product features
  for (const item of input.items) {
    const dbProduct = productMap.get(item.productId);
    if (!dbProduct) {
      return { error: "Sepetinizdeki bir ürün artık mevcut değil." };
    }
    const features = (dbProduct.features || {}) as Record<string, any>;
    const allowedVariations: string[] = Array.isArray(features.variations)
      ? features.variations
      : Array.isArray(features.colors)
        ? features.colors
        : [];
    const requestedVariation = item.color?.trim() || "";

    if (allowedVariations.length > 0) {
      if (!requestedVariation) {
        return {
          error: `"${dbProduct.name}" ürünü için bir seçenek seçmeniz gerekmektedir.`,
        };
      }
      if (!allowedVariations.includes(requestedVariation)) {
        return {
          error: `"${dbProduct.name}" ürünü için seçilen "${requestedVariation}" seçeneği artık geçerli değil. Lütfen ürünü yeniden sepete ekleyin.`,
        };
      }
    }
  }

  // 2. Calculate authoritative line prices and subtotal on the server
  let subtotal = 0;
  const verifiedItems = input.items.map((item) => {
    const dbProduct = productMap.get(item.productId)!;
    const basePrice = Number(dbProduct.price);
    const hasProductDiscount =
      dbProduct.discounted_price !== null &&
      dbProduct.discounted_price !== undefined &&
      Number(dbProduct.discounted_price) < basePrice;

    let unitPrice = basePrice;
    if (hasProductDiscount) {
      unitPrice = Number(dbProduct.discounted_price);
    } else if (activeCampaign) {
      if (activeCampaign.discount_type === "percentage") {
        unitPrice = basePrice - (basePrice * Number(activeCampaign.discount_amount)) / 100;
      } else {
        unitPrice = Math.max(0, basePrice - Number(activeCampaign.discount_amount));
      }
    }

    unitPrice = Math.round(unitPrice * 100) / 100;
    subtotal += unitPrice * item.quantity;

    const features = (dbProduct.features || {}) as Record<string, any>;
    const allowedVariations: string[] = Array.isArray(features.variations)
      ? features.variations
      : Array.isArray(features.colors)
        ? features.colors
        : [];
    const validatedVariation =
      allowedVariations.length > 0 && item.color?.trim()
        ? item.color.trim()
        : undefined;

    const variationMapping = (features.variationMapping ||
      features.colorMapping ||
      {}) as Record<string, string>;
    const mappedImg = validatedVariation
      ? variationMapping[validatedVariation]
      : undefined;
    const itemImages = mappedImg
      ? [mappedImg, ...(dbProduct.images || []).filter((img: string) => img !== mappedImg)]
      : dbProduct.images || [];

    return {
      product_id: dbProduct.id,
      sku: dbProduct.sku as string | null,
      quantity: item.quantity,
      unit_price: unitPrice,
      color: validatedVariation,
      product: {
        name: validatedVariation
          ? `${dbProduct.name} (${validatedVariation})`
          : dbProduct.name,
        images: itemImages,
      },
    };
  });

  subtotal = Math.round(subtotal * 100) / 100;

  // 3. Re-validate coupon on the server
  let appliedCouponCode: string | null = null;
  let discountTotal = 0;

  if (input.couponCode?.trim()) {
    const normalizedCode = input.couponCode.trim().toUpperCase();
    const { data: coupon } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", normalizedCode)
      .eq("is_active", true)
      .single();

    if (!coupon) {
      return { error: "Uygulanan kupon kodu geçersiz veya aktif değil." };
    }
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
      return { error: "Uygulanan kuponun süresi dolmuş." };
    }
    if (coupon.max_usages && coupon.usage_count >= coupon.max_usages) {
      return { error: "Uygulanan kuponun kullanım limiti dolmuş." };
    }
    if (coupon.min_order_amount && subtotal < Number(coupon.min_order_amount)) {
      return {
        error: `Bu kuponu kullanmak için minimum sepet tutarı ₺${coupon.min_order_amount} olmalıdır.`,
      };
    }

    appliedCouponCode = coupon.code;
    if (coupon.discount_type === "percentage") {
      discountTotal = (subtotal * Number(coupon.discount_amount)) / 100;
    } else {
      discountTotal = Math.min(subtotal, Number(coupon.discount_amount));
    }
    discountTotal = Math.round(discountTotal * 100) / 100;
  }

  // 3.5 Calculate authoritative international shipping cost via ShipEntegra when country !== TR
  const rawCountry = (input.shippingCountry || "TR").trim().toUpperCase();
  const shippingCountry = rawCountry === "UK" ? "GB" : rawCountry;
  const countryInfo = getCountryByCode(shippingCountry);
  let shippingCost = 0;
  let customsTax = 0;
  let customsVatRate = 0;
  let customsSummaryLabel: string | null = null;
  let shippingService: string | null = null;
  let shippingMetadata: Record<string, any> | null = null;

  if (shippingCountry !== "TR") {
    if (!/^[A-Z]{2}$/.test(shippingCountry)) {
      return { error: "Geçersiz teslimat ülkesi seçimi." };
    }

    const distinctHsCodes = new Set<string>();
    const packageEstimate = estimateOrderPackage(
      input.items.map((item) => {
        const features = productMap.get(item.productId)?.features || null;
        const hs =
          String(features?.shipping?.hsCode || "940511")
            .replace(/[^0-9]/g, "")
            .slice(0, 6) || "940511";
        distinctHsCodes.add(hs);
        return {
          quantity: item.quantity,
          features,
        };
      })
    );

    try {
      const { quotes, usdToTry, eurToTry, gbpToTry, chfToTry, currencyRates } =
        await calculateShipEntegraRates(shippingCountry, packageEstimate.kgDesi);

      if (quotes.length === 0) {
        return {
          error:
            "Seçilen ülke için şu anda uygun yurt dışı kargo seçeneği bulunamadı. Lütfen WhatsApp hattımızdan destek alın.",
        };
      }

      const selectedQuote = input.shippingCarrier
        ? quotes.find((q) => q.carrier === input.shippingCarrier)
        : quotes[0];

      if (!selectedQuote) {
        return {
          error:
            "Seçilen yurt dışı kargo servisi doğrulanamadı. Lütfen kargo seçeneğinizi yenileyin.",
        };
      }

      shippingCost = selectedQuote.totalTry;
      shippingService = selectedQuote.carrier;
      const vatCalc = calculateCustomsVat({
        countryCode: shippingCountry,
        itemsNetTotal: Math.max(0, subtotal - discountTotal),
        shippingCost,
        currencyRates,
        distinctHsCount: Math.max(1, distinctHsCodes.size),
      });
      customsTax = vatCalc.customsTax;
      customsVatRate = vatCalc.vatRate;
      customsSummaryLabel = vatCalc.summaryLabel;

      shippingMetadata = {
        carrierTitle: selectedQuote.title,
        serviceType: selectedQuote.serviceType,
        shippingUsd: selectedQuote.totalUsd,
        shippingEur: selectedQuote.totalEur,
        shippingGbp: selectedQuote.totalGbp,
        usdToTry,
        eurToTry,
        gbpToTry,
        chfToTry,
        currency: countryInfo.defaultInvoiceCurrency,
        packageEstimate,
        shippingType: vatCalc.recommendedShippingType,
        vatRate: vatCalc.vatRate,
        dutyRate: vatCalc.dutyRate,
        importVat: vatCalc.importVat,
        customsDuty: vatCalc.customsDuty,
        handlingFee: vatCalc.handlingFee,
        customsTax,
        customsRegime: vatCalc.regime,
        customsSummaryLabel: vatCalc.summaryLabel,
        ...(input.shippingRecipient ? { recipient: input.shippingRecipient } : {}),
      };
    } catch (shipErr: any) {
      console.error("Server ShipEntegra rate verification failed:", shipErr);
      return {
        error:
          shipErr?.message ||
          "Yurt dışı kargo ücreti hesaplanamadı. Lütfen tekrar deneyin.",
      };
    }
  } else if (input.shippingRecipient) {
    shippingMetadata = { recipient: input.shippingRecipient };
  }

  const finalTotal = Math.max(
    0,
    Math.round((subtotal - discountTotal + shippingCost + customsTax) * 100) / 100
  );

  // 4. Keep shipping address clean (variations are now stored structurally in order_items.variation)
  const finalShippingAddress = input.shippingAddress.trim();

  let finalBillingAddress = (input.billingAddress || input.shippingAddress).trim();
  if (input.invoiceInfo?.type === "corporate") {
    finalBillingAddress += `\n[Kurumsal Fatura | Firma: ${input.invoiceInfo.companyName?.trim()} | VD: ${input.invoiceInfo.taxOffice?.trim()} | VKN: ${input.invoiceInfo.taxNumber?.trim()}]`;
  } else if (input.invoiceInfo?.type === "individual" && input.invoiceInfo.tcNo?.trim()) {
    finalBillingAddress += `\n[Bireysel Fatura | TCKN: ${input.invoiceInfo.tcNo.trim()}]`;
  }

  // 5. Insert Order & Order Items
  const orderId = crypto.randomUUID();
  const { error: orderError } = await supabase.from("orders").insert({
    id: orderId,
    user_id: user?.id || null,
    customer_name: input.customerName.trim(),
    customer_email: input.customerEmail.trim(),
    customer_phone: input.customerPhone.trim() || "0",
    shipping_address: finalShippingAddress,
    billing_address: finalBillingAddress,
    shipping_country: shippingCountry,
    shipping_cost: shippingCost,
    customs_tax: customsTax,
    shipping_service: shippingService,
    shipping_metadata: shippingMetadata,
    total_amount: finalTotal,
    coupon_code: appliedCouponCode,
    discount_total: discountTotal,
    status: "pending",
    gclid: input.gclid?.trim() || null,
    gbraid: input.gbraid?.trim() || null,
    wbraid: input.wbraid?.trim() || null,
  });

  if (orderError) {
    console.error("Server order creation failed:", orderError);
    return { error: "Sipariş oluşturulurken bir hata oluştu. Lütfen tekrar deneyin." };
  }

  const orderItemRows = verifiedItems.map((item) => ({
    order_id: orderId,
    product_id: item.product_id,
    quantity: item.quantity,
    unit_price: item.unit_price,
    variation: item.color || null,
  }));

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItemRows);

  if (itemsError) {
    console.error("Server order items creation failed:", itemsError);
    await supabase.from("orders").delete().eq("id", orderId);
    return {
      error: "Bir veya birden fazla ürünün stoğu tükendiği için siparişiniz tamamlanamadı.",
    };
  }

  // 6. Increment coupon usage if applied
  if (appliedCouponCode) {
    const { data: couponRow } = await supabase
      .from("coupons")
      .select("usage_count")
      .eq("code", appliedCouponCode)
      .single();
    if (couponRow) {
      await supabase
        .from("coupons")
        .update({ usage_count: (couponRow.usage_count || 0) + 1 })
        .eq("code", appliedCouponCode);
    }
  }

  // 7. Fetch bank info for email & response
  const { data: bankSettings } = await supabase
    .from("settings")
    .select("value")
    .eq("key", "bank_info")
    .single();

  let banks: any[] = [];
  if (bankSettings?.value) {
    banks = Array.isArray(bankSettings.value)
      ? bankSettings.value
      : [bankSettings.value];
  }

  // 8. Send emails directly from server (no unauthenticated public endpoint needed)
  const fromEmail = "siparis@yucelavize.com";
  const adminEmail = "siparis@yucelavize.com";
  const shortOrderId = orderId.split("-")[0].toUpperCase();

  try {
    const emailPromises: Promise<any>[] = [
      resend.emails.send({
        from: `Yücel Avize <${fromEmail}>`,
        to: input.customerEmail.trim(),
        subject: `Siparişiniz Alındı (#${shortOrderId})`,
        react: React.createElement(OrderConfirmationEmail, {
          orderId,
          customerName: input.customerName.trim(),
          totalAmount: finalTotal,
          shippingCost,
          customsTax,
          customsVatRate,
          customsSummaryLabel,
          shippingCountry,
          couponCode: appliedCouponCode,
          discountTotal,
          paymentMethod: "Havale / EFT",
          banks,
          items: verifiedItems,
        }),
      }),
      resend.emails.send({
        from: `Yücel Avize Sistem <${fromEmail}>`,
        to: adminEmail,
        subject:
          shippingCountry !== "TR"
            ? `Yeni Yurt Dışı Sipariş (${shippingCountry}): #${shortOrderId}`
            : `Yeni Sipariş: #${shortOrderId}`,
        react: React.createElement(AdminNewOrderEmail, {
          orderId,
          customerName: input.customerName.trim(),
          customerEmail: input.customerEmail.trim(),
          totalAmount: finalTotal,
          shippingCost,
          customsTax,
          customsVatRate,
          customsSummaryLabel,
          shippingCountry,
          shippingCarrierTitle: shippingMetadata?.carrierTitle || null,
          couponCode: appliedCouponCode,
          discountTotal,
          items: verifiedItems,
        }),
      }),
    ];

    if (input.sendWelcomeEmail) {
      emailPromises.push(
        resend.emails.send({
          from: `Yücel Avize <${fromEmail}>`,
          to: [input.customerEmail.trim()],
          subject: "Yücel Avize'ye Hoş Geldiniz!",
          react: React.createElement(WelcomeEmail, {
            customerName: input.customerName.trim(),
          }),
        })
      );
    }

    await Promise.allSettled(emailPromises);
  } catch (err) {
    console.error("Order emails failed:", err);
  }

  return {
    success: true,
    orderId,
    shortOrderId,
    totalAmount: finalTotal,
    shippingCost,
    customsTax,
    customsVatRate,
    shippingCountry,
    discountTotal,
    couponCode: appliedCouponCode,
    items: verifiedItems.map((i) => ({
      item_id: i.sku || i.product_id,
      item_name: i.product.name,
      item_brand: "Yücel Avize",
      ...(i.color ? { item_variant: i.color } : {}),
      price: i.unit_price,
      quantity: i.quantity,
    })),
  };
}

export async function cancelMyOrder(orderId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Bu işlem için giriş yapmanız gerekir." };
  }

  const { data: order, error: fetchError } = await supabase
    .from("orders")
    .select("id, user_id, status, customer_name, customer_email, total_amount")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !order) {
    return { error: "Sipariş bulunamadı." };
  }

  if (order.status !== "pending") {
    return {
      error:
        "Sadece ödeme bekleyen siparişler doğrudan iptal edilebilir. Onaylanan siparişler için lütfen bizimle iletişime geçin.",
    };
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", orderId)
    .eq("user_id", user.id);

  if (updateError) {
    console.error("Cancel order failed:", updateError);
    return { error: "Sipariş iptal edilirken bir hata oluştu." };
  }

  // Restore stock
  const { data: orderItems } = await supabase
    .from("order_items")
    .select("product_id, quantity")
    .eq("order_id", orderId);

  if (orderItems && orderItems.length > 0) {
    for (const item of orderItems) {
      if (!item.product_id) continue;
      const { data: product } = await supabase
        .from("products")
        .select("stock")
        .eq("id", item.product_id)
        .single();

      if (product) {
        await supabase
          .from("products")
          .update({ stock: product.stock + item.quantity })
          .eq("id", item.product_id);
      }
    }
  }

  // Notify admin and customer
  const shortOrderId = orderId.split("-")[0].toUpperCase();
  const customerTargetEmail = order.customer_email || user.email;
  try {
    await Promise.allSettled([
      resend.emails.send({
        from: "Yücel Avize Sistem <siparis@yucelavize.com>",
        to: ["siparis@yucelavize.com"],
        subject: `Müşteri Sipariş İptali: #${shortOrderId}`,
        text: `Müşteri #${shortOrderId} numaralı siparişini hesabı üzerinden iptal etti.\n\nMüşteri: ${order.customer_name} (${customerTargetEmail || "-"})\nTutar: ₺${Number(order.total_amount).toLocaleString("tr-TR")}`,
      }),
      ...(customerTargetEmail
        ? [
            resend.emails.send({
              from: "Yücel Avize <siparis@yucelavize.com>",
              to: [customerTargetEmail],
              subject: `Siparişiniz İptal Edildi (#${shortOrderId})`,
              text: [
                `Merhaba ${order.customer_name},`,
                ``,
                `#${shortOrderId} numaralı (₺${Number(order.total_amount).toLocaleString("tr-TR")}) siparişiniz talebiniz üzerine iptal edilmiştir.`,
                `Eğer bu sipariş için Havale/EFT gönderdiyseniz, iade işlemi için WhatsApp destek hattımızdan (+90 543 154 34 57) bizimle iletişime geçebilirsiniz.`,
                ``,
                `Yücel Avize`,
              ].join("\n"),
            }),
          ]
        : []),
    ]);
  } catch (err) {
    console.error("Cancel notification email failed:", err);
  }

  revalidatePath("/account");
  revalidatePath(`/account/orders/${orderId}`);
  revalidatePath("/admin/orders");
  return { success: true };
}
