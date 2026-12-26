"use client";

import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

interface PrintOrderSlipProps {
  order: {
    id: string;
    customer_name: string;
    customer_email?: string | null;
    customer_phone?: string | null;
    shipping_address: string;
    billing_address?: string | null;
    total_amount: number;
    discount_total?: number | null;
    coupon_code?: string | null;
    shipping_company?: string | null;
    tracking_number?: string | null;
    created_at: string;
  };
  items: {
    quantity: number;
    unit_price: number;
    variation?: string | null;
    product?: {
      name?: string;
      sku?: string | null;
    } | null;
  }[];
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function PrintOrderSlip({ order, items }: PrintOrderSlipProps) {
  const handlePrint = () => {
    const shortId = order.id.split("-")[0].toUpperCase();
    const dateStr = new Date(order.created_at).toLocaleString("tr-TR");
    const rowsHtml = items
      .map(
        (item) => `
      <tr>
        <td>
          <div>${escapeHtml(item.product?.name || "Ürün")}</div>
          ${item.variation ? `<div style="font-size:11px; color:#555; margin-top:2px;"><strong>Seçenek:</strong> ${escapeHtml(item.variation)}</div>` : ""}
        </td>
        <td>${escapeHtml(item.product?.sku || "-")}</td>
        <td style="text-align:center;">${item.quantity}</td>
        <td style="text-align:right;">₺${Number(item.unit_price).toLocaleString("tr-TR")}</td>
        <td style="text-align:right;">₺${(Number(item.unit_price) * item.quantity).toLocaleString("tr-TR")}</td>
      </tr>`
      )
      .join("");

    const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <title>Kargo & Paketleme Fişi #${shortId}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111; padding: 32px; max-width: 800px; margin: 0 auto; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 22px; font-weight: 800; letter-spacing: 2px; }
    .meta { text-align: right; font-size: 13px; line-height: 1.5; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }
    .box { border: 1px solid #ddd; border-radius: 8px; padding: 14px; font-size: 13px; line-height: 1.5; white-space: pre-wrap; }
    .box h4 { margin: 0 0 8px 0; font-size: 12px; text-transform: uppercase; color: #555; border-bottom: 1px solid #eee; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    th, td { border-bottom: 1px solid #e5e5e5; padding: 10px 8px; text-align: left; }
    th { background: #f7f7f7; font-size: 12px; text-transform: uppercase; }
    .totals { width: 280px; margin-left: auto; font-size: 14px; }
    .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
    .totals .grand { border-top: 2px solid #111; margin-top: 8px; padding-top: 8px; font-weight: 800; font-size: 16px; }
    .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; border-top: 1px dashed #ccc; padding-top: 12px; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">YÜCEL AVİZE</div>
      <div style="font-size:12px; color:#555; margin-top:4px;">www.yucelavize.com · +90 543 154 34 57</div>
    </div>
    <div class="meta">
      <div><strong>Sipariş No:</strong> #${shortId}</div>
      <div><strong>Tarih:</strong> ${escapeHtml(dateStr)}</div>
      ${order.shipping_company ? `<div><strong>Kargo:</strong> ${escapeHtml(order.shipping_company)}</div>` : ""}
      ${order.tracking_number ? `<div><strong>Takip No:</strong> ${escapeHtml(order.tracking_number)}</div>` : ""}
    </div>
  </div>

  <div class="grid">
    <div class="box">
      <h4>Teslimat Bilgileri</h4>
      <strong>${escapeHtml(order.customer_name)}</strong>\nTel: ${escapeHtml(order.customer_phone || "-")}\n${escapeHtml(order.shipping_address)}
    </div>
    <div class="box">
      <h4>Fatura Bilgileri</h4>
      ${escapeHtml(order.billing_address || order.shipping_address)}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Ürün</th>
        <th>SKU</th>
        <th style="text-align:center;">Adet</th>
        <th style="text-align:right;">Birim</th>
        <th style="text-align:right;">Toplam</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>

  <div class="totals">
    <div><span>Ara Toplam:</span><span>₺${(Number(order.total_amount) + Number(order.discount_total || 0)).toLocaleString("tr-TR")}</span></div>
    ${order.discount_total ? `<div><span>İndirim (${escapeHtml(order.coupon_code || "")}):</span><span>-₺${Number(order.discount_total).toLocaleString("tr-TR")}</span></div>` : ""}
    <div><span>Kargo:</span><span>Ücretsiz</span></div>
    <div class="grand"><span>Genel Toplam:</span><span>₺${Number(order.total_amount).toLocaleString("tr-TR")}</span></div>
  </div>

  <div class="footer">
    Kırılabilir Aydınlatma Ürünü — Lütfen Özenle Taşıyınız · Yücel Avize
  </div>
  <script>window.onload = function() { window.print(); }</script>
</body>
</html>`;

    const printWindow = window.open("", "_blank", "width=850,height=700");
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handlePrint}
      className="font-semibold"
    >
      <Printer className="w-4 h-4 mr-2" /> Kargo / Paketleme Fişi Yazdır
    </Button>
  );
}
