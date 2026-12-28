"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { resend } from "@/lib/resend";
import OrderStatusUpdateEmail from "@/components/emails/order-status-update";
import { buildProductReviewUrl } from "@/lib/review-token";
import * as React from "react";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, error: "Yetkisiz işlem: Giriş yapmalısınız." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    return { supabase, error: "Yetkisiz işlem: Yönetici yetkisi gereklidir." };
  }

  return { supabase, error: null };
}

export async function updateOrderStatus(orderId: string, status: string) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  // Fetch current order to check previous status
  const { data: currentOrder } = await supabase
    .from("orders")
    .select("status")
    .eq("id", orderId)
    .single();

  const { data: order, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select(`
      *,
      order_items (
        id,
        product_id,
        quantity,
        unit_price,
        product:products (
          id,
          name,
          slug,
          images,
          category:categories (
            slug
          )
        )
      )
    `)
    .single();

  if (error || !order) {
    console.error("Order status update failed:", error);
    return { error: error?.message || "Order not found" };
  }

  // Restore stock if the order is newly cancelled
  if (currentOrder && currentOrder.status !== "cancelled" && status === "cancelled") {
    const { data: orderItems } = await supabase
      .from("order_items")
      .select("product_id, quantity")
      .eq("order_id", orderId);
      
    if (orderItems && orderItems.length > 0) {
      for (const item of orderItems) {
        // Fetch current stock
        const { data: product } = await supabase
          .from("products")
          .select("stock")
          .eq("id", item.product_id)
          .single();
          
        if (product) {
          // Increment stock
          await supabase
            .from("products")
            .update({ stock: product.stock + item.quantity })
            .eq("id", item.product_id);
        }
      }
    }
  } 
  // Decrease stock if an order is restored from a cancelled state back to an active state
  else if (currentOrder && currentOrder.status === "cancelled" && status !== "cancelled") {
    const { data: orderItems } = await supabase
      .from("order_items")
      .select("product_id, quantity")
      .eq("order_id", orderId);
      
    if (orderItems && orderItems.length > 0) {
      for (const item of orderItems) {
        // Fetch current stock
        const { data: product } = await supabase
          .from("products")
          .select("stock")
          .eq("id", item.product_id)
          .single();
          
        if (product) {
          // Decrement stock
          await supabase
            .from("products")
            .update({ stock: product.stock - item.quantity })
            .eq("id", item.product_id);
        }
      }
    }
  }

  // Send Email
  if (order.customer_email) {
    try {
      const emailItems = (order.order_items || []).map((item: any) => {
        const product = Array.isArray(item.product) ? item.product[0] : item.product;
        const category = product?.category
          ? Array.isArray(product.category)
            ? product.category[0]
            : product.category
          : null;
        const reviewUrl =
          order.status === "delivered"
            ? buildProductReviewUrl({
                categorySlug: category?.slug,
                productSlug: product?.slug,
                orderId: order.id,
                productId: item.product_id || product?.id,
                email: order.customer_email,
              })
            : null;

        return {
          ...item,
          product,
          reviewUrl,
        };
      });

      await resend.emails.send({
        from: "Yücel Avize <siparis@yucelavize.com>",
        to: order.customer_email,
        subject:
          order.status === "delivered"
            ? `Siparişiniz Teslim Edildi — Ürününüzü Değerlendirin (#${order.id.split("-")[0].toUpperCase()})`
            : `Sipariş Durumu Güncellendi (#${order.id.split("-")[0].toUpperCase()})`,
        react: React.createElement(OrderStatusUpdateEmail, {
          orderId: order.id,
          customerName: order.customer_name,
          status: order.status,
          trackingNumber: order.tracking_number,
          trackingUrl: order.tracking_url,
          shippingCompany: order.shipping_company,
          totalAmount: order.total_amount,
          couponCode: order.coupon_code,
          discountTotal: order.discount_total,
          items: emailItems,
        }),
      });
    } catch (err) {
      console.error("Status update email failed:", err);
    }
  }

  revalidatePath("/admin/orders");
  return { success: true };
}

export async function updateOrderCargo(
  orderId: string, 
  cargoData: { shipping_company?: string, tracking_number?: string, tracking_url?: string }
) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }
  
  const { data: order, error } = await supabase
    .from("orders")
    .update({ 
      shipping_company: cargoData.shipping_company,
      tracking_number: cargoData.tracking_number,
      tracking_url: cargoData.tracking_url
    })
    .eq("id", orderId)
    .select(`
      *,
      order_items (
        id,
        product_id,
        quantity,
        unit_price,
        product:products (
          id,
          name,
          slug,
          images,
          category:categories (
            slug
          )
        )
      )
    `)
    .single();

  if (error || !order) {
    console.error("Order cargo update failed:", error);
    return { error: error?.message || "Order not found" };
  }

  // Send Email
  if (order.customer_email) {
    try {
      await resend.emails.send({
        from: "Yücel Avize <siparis@yucelavize.com>",
        to: order.customer_email,
        subject: `Kargo Bilgileriniz Güncellendi (#${order.id.split("-")[0].toUpperCase()})`,
        react: React.createElement(OrderStatusUpdateEmail, {
          orderId: order.id,
          customerName: order.customer_name,
          status: order.status,
          trackingNumber: order.tracking_number,
          trackingUrl: order.tracking_url,
          shippingCompany: order.shipping_company,
          totalAmount: order.total_amount,
          couponCode: order.coupon_code,
          discountTotal: order.discount_total,
          items: order.order_items,
        }),
      });
    } catch (err) {
      console.error("Cargo update email failed:", err);
    }
  }

  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  return { success: true };
}

export async function revalidateProductStorefront(
  productSlug?: string,
  categorySlug?: string
) {
  const { error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/kategori", "layout");
  revalidatePath("/collections", "layout");
  if (productSlug && categorySlug) {
    revalidatePath(`/kategori/${categorySlug}/${productSlug}`);
  }
  revalidatePath("/admin/products");
  return { success: true };
}
