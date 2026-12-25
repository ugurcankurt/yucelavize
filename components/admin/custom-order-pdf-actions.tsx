"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileDown, MessageCircle, Mail, Check, Loader2 } from "lucide-react";
import { toast } from "@/components/ui/toast";
import {
  CustomOrderItem,
  CustomOrderRecord,
  resendCustomOrderEmail,
} from "@/app/actions/custom-orders";

interface CustomOrderPdfActionsProps {
  order: CustomOrderRecord;
  banks?: { bankName?: string; accountName?: string; accountHolder?: string; iban?: string }[];
}

const SOURCE_LABELS: Record<string, string> = {
  whatsapp: "WhatsApp",
  email: "E-posta",
  showroom: "Showroom",
  phone: "Telefon",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Taslak",
  deposit_pending: "Kapora Bekliyor",
  in_production: "Üretimde",
  ready: "Teslime Hazır",
  shipped: "Kargoda",
  delivered: "Teslim Edildi",
  cancelled: "İptal",
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeTurkishPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("90") && digits.length >= 12) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `9${digits}`;
  if (digits.length === 10 && digits.startsWith("5")) return `90${digits}`;
  return digits;
}

function getOrderItems(order: CustomOrderRecord): CustomOrderItem[] {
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
    },
  ];
}

export function CustomOrderPdfActions({
  order,
  banks = [],
}: CustomOrderPdfActionsProps) {
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSentNow, setEmailSentNow] = useState(false);

  const customerName = `${order.customer_first_name} ${order.customer_last_name}`.trim();
  const totalAmount = Number(order.total_amount || 0);
  const requiredDepositAmount = Number(order.required_deposit_amount || 0);
  const depositAmount = Number(order.deposit_amount || 0);
  const pendingDeposit = Math.max(0, requiredDepositAmount - depositAmount);
  const remainingAmount = Math.max(0, totalAmount - depositAmount);
  const items = getOrderItems(order);

  const handleDownloadPdf = () => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://www.yucelavize.com";
    const dateStr = new Date(order.created_at).toLocaleDateString("tr-TR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    const estDateStr = order.estimated_delivery_date
      ? new Date(order.estimated_delivery_date).toLocaleDateString("tr-TR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      : null;

    const itemRowsHtml = items
      .map((item, idx) => {
        const lineTotal = Number(item.unit_price || 0) * Number(item.quantity || 1);
        const metaParts = [item.dimensions, item.color_finish].filter(Boolean).join(" · ");
        return `
          <tr>
            <td style="text-align:center; color:#71717a; width:26px;">${idx + 1}</td>
            <td>
              <strong>${escapeHtml(item.title)}</strong>
              ${item.specs ? `<div style="font-size:10px; color:#52525b; margin-top:2px;">${escapeHtml(item.specs)}</div>` : ""}
            </td>
            <td style="font-size:10.5px; color:#3f3f46;">${escapeHtml(metaParts || "-")}</td>
            <td style="text-align:center;">${item.quantity}</td>
            <td style="text-align:right; white-space:nowrap;">₺${Number(item.unit_price || 0).toLocaleString("tr-TR")}</td>
            <td style="text-align:right; font-weight:800; white-space:nowrap;">₺${lineTotal.toLocaleString("tr-TR")}</td>
          </tr>
        `;
      })
      .join("");

    const banksHtml =
      remainingAmount > 0 && banks.length > 0
        ? `
      <div class="bank-section">
        <div class="section-title">Banka Hesap Bilgilerimiz (Kalan Ödeme İçin)</div>
        <div class="bank-grid">
          ${banks
            .map(
              (b) => `
            <div class="bank-card">
              <div class="bank-name">${escapeHtml(b.bankName || "-")}</div>
              <div class="bank-holder">Alıcı: ${escapeHtml(b.accountName || b.accountHolder || "-")}</div>
              <div class="bank-iban">${escapeHtml(b.iban || "-")}</div>
            </div>
          `
            )
            .join("")}
        </div>
        <div class="bank-note">Ödeme açıklamasına <strong>${escapeHtml(order.order_code)}</strong> form kodunu yazmanızı rica ederiz.</div>
      </div>
    `
        : "";

    const html = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <title>Yucel-Avize-Ozel-Siparis-${escapeHtml(order.order_code)}</title>
  <style>
    @page { size: A4 portrait; margin: 8mm; }
    * { box-sizing: border-box; }
    html, body {
      width: 100%;
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #18181b;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .page {
      width: 100%;
      max-width: 194mm;
      margin: 0 auto;
    }
    .header {
      background: #8c1c13;
      color: #ffffff;
      padding: 14px 20px;
      border-radius: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      break-inside: avoid;
    }
    .brand-wrap { display: flex; align-items: center; gap: 12px; }
    .brand-logo { width: 38px; height: 38px; object-fit: contain; }
    .brand-name { font-size: 17px; font-weight: 900; letter-spacing: 2.5px; line-height: 1.1; }
    .brand-sub { font-size: 10px; opacity: 0.9; margin-top: 2px; letter-spacing: 0.5px; }
    .doc-meta { text-align: right; font-size: 11px; line-height: 1.45; }
    .doc-badge {
      display: inline-block;
      background: rgba(255,255,255,0.18);
      padding: 2px 9px;
      border-radius: 999px;
      font-weight: 800;
      font-size: 11.5px;
      letter-spacing: 0.5px;
      margin-bottom: 3px;
    }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 10px; break-inside: avoid; }
    .card {
      border: 1px solid #e4e4e7;
      border-radius: 10px;
      padding: 10px 14px;
      background: #fafafa;
    }
    .section-title {
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #8c1c13;
      margin-bottom: 6px;
      padding-bottom: 4px;
      border-bottom: 1px solid #fecaca;
    }
    .info-row { font-size: 11px; line-height: 1.4; margin-bottom: 2px; }
    .info-row strong { color: #18181b; }
    .product-box {
      border: 1px solid #e4e4e7;
      border-radius: 10px;
      padding: 11px 14px;
      margin-bottom: 10px;
      break-inside: avoid;
    }
    table { width: 100%; border-collapse: collapse; font-size: 11px; margin-top: 4px; }
    th, td { padding: 5.5px 7px; border-bottom: 1px solid #e4e4e7; text-align: left; vertical-align: top; }
    th { background: #fef2f2; color: #8c1c13; font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.4px; font-weight: 800; }
    .specs-block {
      margin-top: 8px;
      padding: 7px 10px;
      background: #fafafa;
      border-radius: 6px;
      border: 1px solid #e4e4e7;
      font-size: 10.5px;
      line-height: 1.4;
      white-space: pre-wrap;
    }
    .payment-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 10px; margin-bottom: 10px; break-inside: avoid; }
    .totals-card {
      border: 1.5px solid #8c1c13;
      background: #fef2f2;
      border-radius: 10px;
      padding: 10px 14px;
    }
    .tot-row { display: flex; justify-content: space-between; font-size: 11.5px; padding: 2.5px 0; }
    .tot-row.deposit { color: #15803d; font-weight: 700; }
    .tot-row.remaining {
      border-top: 1.5px solid #8c1c13;
      margin-top: 5px;
      padding-top: 6px;
      font-size: 14px;
      font-weight: 900;
      color: #8c1c13;
    }
    .bank-section {
      border: 1px solid #e4e4e7;
      border-radius: 10px;
      padding: 9px 14px;
      margin-bottom: 10px;
      background: #ffffff;
      break-inside: avoid;
    }
    .bank-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .bank-card { border: 1px solid #e4e4e7; background: #fafafa; border-radius: 6px; padding: 6px 10px; }
    .bank-name { font-size: 11px; font-weight: 800; color: #18181b; }
    .bank-holder { font-size: 10px; color: #52525b; margin: 1px 0 2px; }
    .bank-iban { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; font-weight: 700; color: #8c1c13; }
    .bank-note { font-size: 9.5px; color: #52525b; margin-top: 5px; }
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-top: 10px;
      padding-top: 8px;
      border-top: 1px dashed #d4d4d8;
      break-inside: avoid;
    }
    .sig-box { font-size: 10px; color: #52525b; }
    .sig-line { margin-top: 22px; border-top: 1px solid #a1a1aa; padding-top: 4px; font-weight: 700; color: #18181b; }
    .footer {
      margin-top: 8px;
      padding-top: 7px;
      border-top: 1px solid #e4e4e7;
      text-align: center;
      font-size: 9.5px;
      color: #71717a;
      line-height: 1.4;
      break-inside: avoid;
    }
    @media print {
      html, body { height: 281mm; overflow: hidden; }
      .page { page-break-after: avoid; page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="page">
    <div class="header">
      <div class="brand-wrap">
        <img src="${origin}/yucel_avize_logo_white.webp" alt="Yücel Avize" class="brand-logo" />
        <div>
          <div class="brand-name">YÜCEL AVİZE</div>
          <div class="brand-sub">ÖZEL TASARIM SİPARİŞ FORMU</div>
        </div>
      </div>
      <div class="doc-meta">
        <div class="doc-badge">${escapeHtml(order.order_code)}</div>
        <div><strong>Tarih:</strong> ${escapeHtml(dateStr)}</div>
        <div><strong>Kanal:</strong> ${escapeHtml(SOURCE_LABELS[order.source] || order.source)} · <strong>Durum:</strong> ${escapeHtml(STATUS_LABELS[order.status] || order.status)}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="section-title">Müşteri Bilgileri</div>
        <div class="info-row"><strong>Ad Soyad:</strong> ${escapeHtml(customerName)}</div>
        <div class="info-row"><strong>Telefon:</strong> ${escapeHtml(order.customer_phone)}</div>
        <div class="info-row"><strong>E-posta:</strong> ${escapeHtml(order.customer_email || "-")}</div>
        ${order.billing_info ? `<div class="info-row"><strong>Fatura Bilgisi:</strong> ${escapeHtml(order.billing_info)}</div>` : ""}
      </div>
      <div class="card">
        <div class="section-title">Teslimat &amp; Termin</div>
        <div class="info-row"><strong>Termin Süresi:</strong> ${escapeHtml(order.lead_time)}</div>
        ${estDateStr ? `<div class="info-row"><strong>Tahmini Teslim:</strong> ${escapeHtml(estDateStr)}</div>` : ""}
        <div class="info-row" style="white-space:pre-wrap;"><strong>Teslimat Adresi:</strong> ${escapeHtml(order.delivery_address)}</div>
      </div>
    </div>

    <div class="product-box">
      <div class="section-title">Özel Tasarım Ürün Kalemleri (${items.length})</div>
      <table>
        <thead>
          <tr>
            <th style="text-align:center;">#</th>
            <th>Ürün / Proje Kalemi</th>
            <th>Ölçü &amp; Renk</th>
            <th style="text-align:center;">Adet</th>
            <th style="text-align:right;">Birim</th>
            <th style="text-align:right;">Toplam</th>
          </tr>
        </thead>
        <tbody>
          ${itemRowsHtml}
        </tbody>
      </table>
      ${order.product_specs ? `<div class="specs-block"><strong>Genel Teknik Detaylar:</strong> ${escapeHtml(order.product_specs)}</div>` : ""}
    </div>

    <div class="payment-grid">
      <div class="card">
        <div class="section-title">Sipariş Koşulları &amp; Notlar</div>
        <div class="info-row">• Özel ölçü ve özel tasarım ürünlerde üretim, kapora onayı ile başlar.</div>
        <div class="info-row">• Kalan bakiye, ürün sevkiyatı öncesinde tamamlanır.</div>
        <div class="info-row">• Tüm Türkiye&apos;ye özel korumalı ambalaj ile ücretsiz kargo sağlanır.</div>
        ${order.notes ? `<div class="info-row" style="margin-top:6px; white-space:pre-wrap;"><strong>Ek Not:</strong> ${escapeHtml(order.notes)}</div>` : ""}
      </div>
      <div class="totals-card">
        <div class="section-title" style="border-bottom-color:#fca5a5;">Ödeme Özeti</div>
        <div class="tot-row"><span>Ödeme Yöntemi</span><strong>${escapeHtml(order.payment_method || "Havale / EFT")}</strong></div>
        <div class="tot-row"><span>Toplam Tutar</span><strong>₺${totalAmount.toLocaleString("tr-TR")}</strong></div>
        ${requiredDepositAmount > 0 ? `<div class="tot-row"><span>Ödenmesi Gereken Kapora</span><strong>₺${requiredDepositAmount.toLocaleString("tr-TR")}</strong></div>` : ""}
        <div class="tot-row deposit"><span>Alınan Kapora</span><span>-₺${depositAmount.toLocaleString("tr-TR")}</span></div>
        ${pendingDeposit > 0 ? `<div class="tot-row" style="color:#b45309; font-weight:800;"><span>Bekleyen Kapora Ödemesi</span><span>₺${pendingDeposit.toLocaleString("tr-TR")}</span></div>` : ""}
        <div class="tot-row remaining"><span>Geriye Kalan Ödeme</span><span>₺${remainingAmount.toLocaleString("tr-TR")}</span></div>
      </div>
    </div>

    ${banksHtml}

    <div class="signatures">
      <div class="sig-box">
        Sipariş detaylarını, ölçüleri ve termin süresini onaylıyorum.
        <div class="sig-line">Müşteri Ad Soyad / İmza (${escapeHtml(customerName)})</div>
      </div>
      <div class="sig-box">
        Yücel Avize Sipariş Onayı
        <div class="sig-line">Yücel Avize Yetkili Kaşe / İmza</div>
      </div>
    </div>

    <div class="footer">
      <strong>YÜCEL AVİZE</strong> · www.yucelavize.com · Tel &amp; WhatsApp: +90 543 154 34 57 · info@yucelavize.com<br/>
      Sefaköy Showroom: Kartaltepe, Belediye Cd. No:3, Küçükçekmece/İstanbul · İstoç Showroom: İstoç Toptancılar Çarşısı 4. Ada No:131, Bağcılar/İstanbul
    </div>
  </div>
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`;

    const win = window.open("", "_blank", "width=900,height=850");
    if (win) {
      win.document.write(html);
      win.document.close();
    } else {
      toast.add({
        title: "Açılır Pencere Engellendi",
        description: "PDF önizlemesi için tarayıcı pop-up iznini açın.",
        type: "error",
      } as any);
    }
  };

  const handleShareWhatsApp = () => {
    const phone = normalizeTurkishPhone(order.customer_phone);
    const itemLines = items.map((item, idx) => {
      const lineTotal = Number(item.unit_price || 0) * Number(item.quantity || 1);
      const extra = [item.dimensions, item.color_finish].filter(Boolean).join(" / ");
      return `${idx + 1}. ${item.title}${extra ? ` (${extra})` : ""} — ${item.quantity} adet · ₺${lineTotal.toLocaleString("tr-TR")}`;
    });

    const lines = [
      `*YÜCEL AVİZE — ÖZEL TASARIM SİPARİŞ FORMU*`,
      `Form Kodu: *${order.order_code}*`,
      ``,
      `*Müşteri:* ${customerName}`,
      `*Ürün Kalemleri:*`,
      ...itemLines,
      ``,
      `*Termin Süresi:* ${order.lead_time}`,
      `*Toplam Tutar:* ₺${totalAmount.toLocaleString("tr-TR")}`,
      ...(requiredDepositAmount > 0
        ? [`*Ödenmesi Gereken Kapora:* ₺${requiredDepositAmount.toLocaleString("tr-TR")}`]
        : []),
      `*Alınan Kapora:* ₺${depositAmount.toLocaleString("tr-TR")}`,
      ...(pendingDeposit > 0
        ? [`*Bekleyen Kapora Ödemesi:* ₺${pendingDeposit.toLocaleString("tr-TR")}`]
        : []),
      `*Geriye Kalan Ödeme:* ₺${remainingAmount.toLocaleString("tr-TR")}`,
      ``,
      `*Teslimat Adresi:* ${order.delivery_address}`,
      ``,
      `Sipariş formunuzun kurumsal PDF kopyası ekte paylaşılmaktadır. Bizi tercih ettiğiniz için teşekkür ederiz.`,
      `www.yucelavize.com`,
    ];

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");

    toast.add({
      title: "WhatsApp Açıldı",
      description:
        "PDF İndir / Yazdır ile kaydettiğiniz kurumsal PDF'i açılan sohbete doğrudan ekleyebilirsiniz.",
      type: "info",
    } as any);
  };

  const handleResendEmail = async () => {
    setSendingEmail(true);
    const res = await resendCustomOrderEmail(order.id);
    setSendingEmail(false);

    if (res.error) {
      toast.add({
        title: "E-posta Gönderilemedi",
        description: res.error,
        type: "error",
      } as any);
    } else {
      setEmailSentNow(true);
      toast.add({
        title: "E-posta Gönderildi",
        description: `Özel sipariş formu ${order.customer_email} adresine iletildi.`,
        type: "success",
      } as any);
      setTimeout(() => setEmailSentNow(false), 3000);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Button
        type="button"
        variant="default"
        size="sm"
        onClick={handleDownloadPdf}
        className="h-10 rounded-xl font-semibold shadow-sm"
      >
        <FileDown className="w-4 h-4 mr-1.5" /> Kurumsal PDF İndir / Yazdır
      </Button>

      <Button
        type="button"
        size="sm"
        onClick={handleShareWhatsApp}
        className="h-10 rounded-xl font-semibold bg-[#25D366] hover:bg-[#128C7E] text-white shadow-sm"
      >
        <MessageCircle className="w-4 h-4 mr-1.5" /> WhatsApp&apos;ta Paylaş
      </Button>

      {order.customer_email && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleResendEmail}
          disabled={sendingEmail}
          className="h-10 rounded-xl font-semibold"
        >
          {sendingEmail ? (
            <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
          ) : emailSentNow ? (
            <Check className="w-4 h-4 mr-1.5 text-emerald-600" />
          ) : (
            <Mail className="w-4 h-4 mr-1.5" />
          )}
          {sendingEmail ? "Gönderiliyor..." : "E-posta Gönder"}
        </Button>
      )}
    </div>
  );
}
