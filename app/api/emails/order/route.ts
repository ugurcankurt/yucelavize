import { NextResponse } from "next/server";
import { resend } from "@/lib/resend";
import { createClient } from "@/lib/supabase/server";
import OrderConfirmationEmail from "@/components/emails/order-confirmation";
import AdminNewOrderEmail from "@/components/emails/admin-new-order";
import * as React from "react";

export async function POST(request: Request) {
  try {
    const { orderId } = await request.json();
    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const isAdmin = profile?.role === "admin";

    const { data: order, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items (
          *,
          product:products (*)
        )
      `)
      .eq("id", orderId)
      .single();

    if (error || !order) {
      console.error("Order fetch error for email:", error);
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (!isAdmin && order.user_id !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Fetch bank info
    const { data: bankSettings } = await supabase
      .from("settings")
      .select("value")
      .eq("key", "bank_info")
      .single();

    let banks: any[] = [];
    if (bankSettings?.value) {
      if (Array.isArray(bankSettings.value)) {
        banks = bankSettings.value;
      } else {
        banks = [bankSettings.value];
      }
    }

    const fromEmail = "siparis@yucelavize.com";
    const adminEmail = "siparis@yucelavize.com";

    // 1. Send to Customer
    const customerEmailResult = order.customer_email
      ? await resend.emails.send({
          from: `Yücel Avize <${fromEmail}>`,
          to: order.customer_email,
          subject: `Siparişiniz Alındı (#${order.id.split("-")[0].toUpperCase()})`,
          react: React.createElement(OrderConfirmationEmail, {
            orderId: order.id,
            customerName: order.customer_name,
            totalAmount: order.total_amount,
            couponCode: order.coupon_code,
            discountTotal: order.discount_total,
            paymentMethod: order.payment_method,
            banks: banks,
            items: order.order_items || [],
          }),
        })
      : null;

    // 2. Send to Admin
    const adminEmailResult = await resend.emails.send({
      from: `Yücel Avize Sistem <${fromEmail}>`,
      to: adminEmail,
      subject: `Yeni Sipariş: #${order.id.split("-")[0].toUpperCase()}`,
      react: React.createElement(AdminNewOrderEmail, {
        orderId: order.id,
        customerName: order.customer_name,
        customerEmail: order.customer_email,
        totalAmount: order.total_amount,
        couponCode: order.coupon_code,
        discountTotal: order.discount_total,
        items: order.order_items || [],
      }),
    });

    return NextResponse.json({ 
      success: true, 
      customer: customerEmailResult, 
      admin: adminEmailResult 
    });
  } catch (error: any) {
    console.error("Email sending failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
