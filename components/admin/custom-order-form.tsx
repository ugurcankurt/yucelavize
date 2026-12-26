"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import {
  createCustomOrder,
  updateCustomOrder,
  deleteCustomOrder,
  CustomOrderRecord,
  CustomOrderItem,
} from "@/app/actions/custom-orders";
import {
  User,
  Sparkles,
  Wallet,
  CalendarClock,
  Mail,
  Trash2,
  Loader2,
  Save,
  Plus,
  X,
  CheckCircle2,
} from "lucide-react";

interface CustomOrderFormProps {
  initialData?: CustomOrderRecord;
}

interface EditableItem {
  title: string;
  dimensions: string;
  color_finish: string;
  quantity: string;
  unit_price: string;
  specs: string;
}

function createEmptyItem(): EditableItem {
  return {
    title: "",
    dimensions: "",
    color_finish: "",
    quantity: "1",
    unit_price: "",
    specs: "",
  };
}

function hydrateInitialItems(initialData?: CustomOrderRecord): EditableItem[] {
  if (!initialData) return [createEmptyItem()];

  if (Array.isArray(initialData.items) && initialData.items.length > 0) {
    return initialData.items.map((item) => ({
      title: item.title || "",
      dimensions: item.dimensions || "",
      color_finish: item.color_finish || "",
      quantity: String(item.quantity || 1),
      unit_price: String(item.unit_price ?? ""),
      specs: item.specs || "",
    }));
  }

  const qty = Math.max(1, Number(initialData.quantity) || 1);
  const unitPrice = Number(initialData.total_amount || 0) / qty;
  return [
    {
      title: initialData.product_title || "",
      dimensions: initialData.dimensions || "",
      color_finish: initialData.color_finish || "",
      quantity: String(qty),
      unit_price: String(unitPrice),
      specs: "",
    },
  ];
}

export function CustomOrderForm({ initialData }: CustomOrderFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialData);

  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [source, setSource] = useState<CustomOrderRecord["source"]>(
    initialData?.source || "whatsapp"
  );
  const [customerFirstName, setCustomerFirstName] = useState(
    initialData?.customer_first_name || ""
  );
  const [customerLastName, setCustomerLastName] = useState(
    initialData?.customer_last_name || ""
  );
  const [customerPhone, setCustomerPhone] = useState(
    initialData?.customer_phone || ""
  );
  const [customerEmail, setCustomerEmail] = useState(
    initialData?.customer_email || ""
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    initialData?.delivery_address || ""
  );
  const [billingInfo, setBillingInfo] = useState(initialData?.billing_info || "");
  const [adRefCode, setAdRefCode] = useState(initialData?.ad_ref_code || "");
  const [gclid, setGclid] = useState(initialData?.gclid || "");

  const [items, setItems] = useState<EditableItem[]>(() =>
    hydrateInitialItems(initialData)
  );
  const [productSpecs, setProductSpecs] = useState(
    initialData?.product_specs || ""
  );
  const [leadTime, setLeadTime] = useState(
    initialData?.lead_time || "15–20 İş Günü"
  );
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState(
    initialData?.estimated_delivery_date || ""
  );

  const [requiredDepositAmount, setRequiredDepositAmount] = useState(
    initialData ? String(initialData.required_deposit_amount || 0) : ""
  );
  const [depositAmount, setDepositAmount] = useState(
    initialData ? String(initialData.deposit_amount) : "0"
  );
  const [paymentMethod, setPaymentMethod] = useState(
    initialData?.payment_method || "Havale / EFT"
  );
  const [status, setStatus] = useState<CustomOrderRecord["status"]>(
    initialData?.status || "deposit_pending"
  );
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [sendEmail, setSendEmail] = useState(!isEditing);

  const updateItem = (idx: number, field: keyof EditableItem, value: string) => {
    setItems((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, createEmptyItem()]);
  };

  const removeItem = (idx: number) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const parsedTotal = items.reduce((sum, item) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const price = Math.max(0, Number(item.unit_price) || 0);
    return sum + qty * price;
  }, 0);
  const parsedRequiredDeposit = Math.max(0, Number(requiredDepositAmount) || 0);
  const parsedDeposit = Math.max(0, Number(depositAmount) || 0);
  const pendingDeposit = Math.max(0, parsedRequiredDeposit - parsedDeposit);
  const remainingAmount = Math.max(0, parsedTotal - parsedDeposit);

  const handleMarkDepositPaid = () => {
    setDepositAmount(String(parsedRequiredDeposit));
    if (status === "deposit_pending" || status === "draft") {
      setStatus("in_production");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const normalizedItems: CustomOrderItem[] = items
      .map((item) => ({
        title: item.title.trim(),
        dimensions: item.dimensions.trim() || undefined,
        color_finish: item.color_finish.trim() || undefined,
        quantity: Math.max(1, Number(item.quantity) || 1),
        unit_price: Math.max(0, Number(item.unit_price) || 0),
        specs: item.specs.trim() || undefined,
      }))
      .filter((item) => item.title.length > 0);

    if (normalizedItems.length === 0) {
      setSubmitting(false);
      toast.add({
        title: "Ürün Kalemi Gerekli",
        description: "Lütfen en az 1 ürün kalemi adı girin.",
        type: "error",
      } as any);
      return;
    }

    const payload = {
      source,
      customer_first_name: customerFirstName,
      customer_last_name: customerLastName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      delivery_address: deliveryAddress,
      billing_info: billingInfo,
      items: normalizedItems,
      product_specs: productSpecs,
      lead_time: leadTime,
      estimated_delivery_date: estimatedDeliveryDate || undefined,
      total_amount: parsedTotal,
      required_deposit_amount: parsedRequiredDeposit,
      deposit_amount: parsedDeposit,
      payment_method: paymentMethod,
      status,
      notes,
      ad_ref_code: adRefCode,
      gclid,
      sendEmail,
    };

    if (isEditing && initialData) {
      const res = await updateCustomOrder(initialData.id, payload);
      setSubmitting(false);
      if (res.error) {
        toast.add({
          title: "Güncellenemedi",
          description: res.error,
          type: "error",
        } as any);
        return;
      }
      toast.add({
        title: "Özel Sipariş Güncellendi",
        description: res.emailSent
          ? "Değişiklikler kaydedildi ve müşteriye güncel e-posta gönderildi."
          : "Değişiklikler başarıyla kaydedildi.",
        type: "success",
      } as any);
      router.refresh();
    } else {
      const res = await createCustomOrder(payload);
      setSubmitting(false);
      if (res.error) {
        toast.add({
          title: "Oluşturulamadı",
          description: res.error,
          type: "error",
        } as any);
        return;
      }
      toast.add({
        title: `Sipariş Formu Oluşturuldu (${res.orderCode})`,
        description: res.emailSent
          ? "Kayıt oluşturuldu ve müşteriye kurumsal e-posta gönderildi."
          : res.emailWarning || "Kayıt oluşturuldu. Şimdi PDF indirip WhatsApp'tan paylaşabilirsiniz.",
        type: "success",
      } as any);
      router.push(`/admin/custom-orders/${res.id}`);
    }
  };

  const handleDelete = async () => {
    if (!initialData) return;
    if (!window.confirm(`${initialData.order_code} kaydını silmek istediğinize emin misiniz?`)) {
      return;
    }
    setDeleting(true);
    const res = await deleteCustomOrder(initialData.id);
    setDeleting(false);
    if (res.error) {
      toast.add({ title: "Silinemedi", description: res.error, type: "error" } as any);
      return;
    }
    toast.add({ title: "Silindi", description: "Özel sipariş kaydı silindi.", type: "success" } as any);
    router.push("/admin/custom-orders");
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Main Form */}
      <div className="lg:col-span-8 space-y-6">
        {/* Müşteri Bilgileri */}
        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-border/50 pb-3.5">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <User className="w-4 h-4 text-primary" /> Müşteri &amp; Teslimat Bilgileri
            </h2>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as CustomOrderRecord["source"])}
              className="h-9 px-3 rounded-xl border border-border bg-muted/50 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-primary/30"
              aria-label="Sipariş Kanalı"
            >
              <option value="whatsapp">Kanal: WhatsApp</option>
              <option value="email">Kanal: E-posta</option>
              <option value="showroom">Kanal: Showroom</option>
              <option value="phone">Kanal: Telefon</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="firstName">Müşteri Adı *</Label>
              <Input
                id="firstName"
                value={customerFirstName}
                onChange={(e) => setCustomerFirstName(e.target.value)}
                required
                placeholder="Örn: Ahmet"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lastName">Müşteri Soyadı *</Label>
              <Input
                id="lastName"
                value={customerLastName}
                onChange={(e) => setCustomerLastName(e.target.value)}
                required
                placeholder="Örn: Yılmaz"
                className="h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="phone">Telefon / WhatsApp *</Label>
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
                placeholder="05XX XXX XX XX"
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">E-posta Adresi (Bildirim İçin)</Label>
              <Input
                id="email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="musteri@ornek.com"
                className="h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="deliveryAddress">Teslimat Adresi *</Label>
            <Textarea
              id="deliveryAddress"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              required
              rows={3}
              placeholder="Mahalle, sokak, bina/daire no, ilçe / il..."
              className="rounded-xl resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="billingInfo">Fatura Bilgileri (Opsiyonel — Firma / Vergi No / TCKN)</Label>
            <Input
              id="billingInfo"
              value={billingInfo}
              onChange={(e) => setBillingInfo(e.target.value)}
              placeholder="Örn: ABC Mimarlık Ltd. Şti. — Kadıköy VD / 1234567890"
              className="h-11 rounded-xl"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/40">
            <div className="space-y-1.5">
              <Label htmlFor="adRefCode">
                Google Ads Ref Kodu (WhatsApp mesajında varsa)
              </Label>
              <Input
                id="adRefCode"
                value={adRefCode}
                onChange={(e) => setAdRefCode(e.target.value)}
                placeholder="Örn: YA-7K4M"
                className="h-11 rounded-xl font-mono uppercase"
              />
              <p className="text-[11px] text-muted-foreground">
                Reklamdan gelen WhatsApp mesajının sonundaki <code className="font-mono">[Ref: YA-XXXX]</code> kodunu yazın; GCLID otomatik eşleşir.
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gclid">
                Eşleşen GCLID (Otomatik veya Manuel)
              </Label>
              <Input
                id="gclid"
                value={gclid}
                onChange={(e) => setGclid(e.target.value)}
                placeholder="Ref kodu girildiğinde otomatik dolar"
                className="h-11 rounded-xl font-mono text-xs"
              />
              {initialData?.gclid && (
                <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  ✓ Google Ads tıklaması eşleşti
                  {initialData.utm_campaign ? ` · Kampanya: ${initialData.utm_campaign}` : ""}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Özel Tasarım Ürün Kalemleri */}
        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-3.5">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" /> Ürün Kalemleri ({items.length})
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addItem}
              className="rounded-xl h-9 text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Yeni Ürün Kalemi Ekle
            </Button>
          </div>

          <div className="space-y-4">
            {items.map((item, idx) => {
              const lineTotal =
                Math.max(1, Number(item.quantity) || 1) *
                Math.max(0, Number(item.unit_price) || 0);

              return (
                <div
                  key={idx}
                  className="rounded-xl border border-border/70 bg-muted/25 p-4 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                      Kalem #{idx + 1}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-foreground tabular-nums">
                        Satır Toplamı: ₺{lineTotal.toLocaleString("tr-TR")}
                      </span>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-destructive hover:underline cursor-pointer"
                          aria-label={`Kalem ${idx + 1} sil`}
                        >
                          <X className="w-3.5 h-3.5" /> Kaldır
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`item-title-${idx}`}>Ürün / Proje Adı *</Label>
                    <Input
                      id={`item-title-${idx}`}
                      value={item.title}
                      onChange={(e) => updateItem(idx, "title", e.target.value)}
                      required
                      placeholder="Örn: Özel Ölçü Zümrüt Çakıl Taşlı Galeri Boşluğu Avize"
                      className="h-10 rounded-xl bg-background"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor={`item-dim-${idx}`} className="text-xs">Ölçüler</Label>
                      <Input
                        id={`item-dim-${idx}`}
                        value={item.dimensions}
                        onChange={(e) => updateItem(idx, "dimensions", e.target.value)}
                        placeholder="120x240 cm"
                        className="h-10 rounded-xl bg-background text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`item-color-${idx}`} className="text-xs">Renk / Kaplama</Label>
                      <Input
                        id={`item-color-${idx}`}
                        value={item.color_finish}
                        onChange={(e) => updateItem(idx, "color_finish", e.target.value)}
                        placeholder="Fırçalanmış Gold"
                        className="h-10 rounded-xl bg-background text-sm"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`item-qty-${idx}`} className="text-xs">Adet *</Label>
                      <Input
                        id={`item-qty-${idx}`}
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) => updateItem(idx, "quantity", e.target.value)}
                        required
                        className="h-10 rounded-xl bg-background text-sm font-semibold tabular-nums"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor={`item-price-${idx}`} className="text-xs">Birim Fiyat (₺) *</Label>
                      <Input
                        id={`item-price-${idx}`}
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.unit_price}
                        onChange={(e) => updateItem(idx, "unit_price", e.target.value)}
                        required
                        placeholder="0"
                        className="h-10 rounded-xl bg-background text-sm font-bold tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`item-specs-${idx}`} className="text-xs">
                      Kaleme Özel Detay (Opsiyonel)
                    </Label>
                    <Input
                      id={`item-specs-${idx}`}
                      value={item.specs}
                      onChange={(e) => updateItem(idx, "specs", e.target.value)}
                      placeholder="Örn: 3000K gün ışığı LED, 2.5m kablo, özel rozans..."
                      className="h-10 rounded-xl bg-background text-sm"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={addItem}
            className="w-full h-10 rounded-xl border-dashed text-xs font-semibold"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Başka Bir Ürün Kalemi Ekle
          </Button>

          {/* Termin & Genel Notlar */}
          <div className="pt-4 border-t border-border/50 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="leadTime" className="flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5 text-primary" /> Termin Süresi *
                </Label>
                <Input
                  id="leadTime"
                  value={leadTime}
                  onChange={(e) => setLeadTime(e.target.value)}
                  required
                  placeholder="Örn: 15–20 İş Günü"
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="estimatedDeliveryDate">Tahmini Teslim Tarihi (Opsiyonel)</Label>
                <Input
                  id="estimatedDeliveryDate"
                  type="date"
                  value={estimatedDeliveryDate}
                  onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
                  className="h-11 rounded-xl"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="productSpecs">Genel Teknik Özellikler / Üretim Notu (Opsiyonel)</Label>
              <Textarea
                id="productSpecs"
                value={productSpecs}
                onChange={(e) => setProductSpecs(e.target.value)}
                rows={2}
                placeholder="Tüm sipariş için geçerli teknik detay veya montaj açıklaması..."
                className="rounded-xl resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Ek Notlar (PDF ve E-postada Görünür)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Örn: Sevkiyat öncesi aranacak..."
                className="rounded-xl resize-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Payment, Deposit & Live Summary */}
      <div className="lg:col-span-4 space-y-6">
        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm space-y-5 sticky top-24">
          <div className="border-b border-border/50 pb-3.5">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <Wallet className="w-4 h-4 text-primary" /> Ödeme, Kapora &amp; Durum
            </h2>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="requiredDepositAmount">Ödenmesi Gereken Kapora (₺)</Label>
            <Input
              id="requiredDepositAmount"
              type="number"
              min={0}
              step="0.01"
              value={requiredDepositAmount}
              onChange={(e) => setRequiredDepositAmount(e.target.value)}
              placeholder="Örn: 15000"
              className="h-11 rounded-xl font-bold text-amber-700 dark:text-amber-400 tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="depositAmount">Alınan Kapora (₺)</Label>
              {pendingDeposit > 0 && (
                <button
                  type="button"
                  onClick={handleMarkDepositPaid}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Kaporayı Alındı İşaretle
                </button>
              )}
            </div>
            <Input
              id="depositAmount"
              type="number"
              min={0}
              step="0.01"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0"
              className="h-11 rounded-xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums"
            />
          </div>

          {/* Live Calculation Box */}
          <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Toplam ({items.length} kalem)</span>
              <span className="font-bold text-foreground tabular-nums">
                ₺{parsedTotal.toLocaleString("tr-TR")}
              </span>
            </div>
            {parsedRequiredDeposit > 0 && (
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Ödenmesi Gereken Kapora</span>
                <span className="font-semibold text-foreground tabular-nums">
                  ₺{parsedRequiredDeposit.toLocaleString("tr-TR")}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-400">
              <span>Alınan Kapora</span>
              <span className="font-bold tabular-nums">
                -₺{parsedDeposit.toLocaleString("tr-TR")}
              </span>
            </div>
            {pendingDeposit > 0 && (
              <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2.5 py-1.5">
                <span className="font-semibold">Bekleyen Kapora</span>
                <span className="font-extrabold tabular-nums">
                  ₺{pendingDeposit.toLocaleString("tr-TR")}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-primary/20 flex items-center justify-between">
              <span className="text-sm font-bold text-foreground">Geriye Kalan Ödeme</span>
              <span className="text-xl font-black text-primary tabular-nums">
                ₺{remainingAmount.toLocaleString("tr-TR")}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="paymentMethod">Ödeme Yöntemi</Label>
              <select
                id="paymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-medium outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="Havale / EFT">Havale / EFT</option>
                <option value="Nakit (Showroom)">Nakit (Showroom)</option>
                <option value="Kredi Kartı (Showroom)">Kredi Kartı (Showroom)</option>
                <option value="Kapora Havale + Kalan Sevkiyat Öncesi">
                  Kapora Havale + Kalan Sevkiyat Öncesi
                </option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="status">Sipariş Durumu</Label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value as CustomOrderRecord["status"])}
                className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-medium outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="deposit_pending">Kapora Bekliyor</option>
                <option value="in_production">Üretimde</option>
                <option value="ready">Teslime Hazır</option>
                <option value="shipped">Kargoda</option>
                <option value="delivered">Teslim Edildi</option>
                <option value="draft">Taslak</option>
                <option value="cancelled">İptal</option>
              </select>
            </div>
          </div>

          {/* Email Send Toggle */}
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-muted/50 border border-border/60 cursor-pointer">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-primary cursor-pointer"
            />
            <span className="text-xs text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-primary" /> Müşteriye e-posta gönder
              </span>
              <br />
              Kaydedildiğinde kurumsal sipariş formu e-postası gönderilir.
            </span>
          </label>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-12 rounded-xl font-bold text-sm shadow-sm"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            {submitting
              ? "Kaydediliyor..."
              : isEditing
                ? "Değişiklikleri Kaydet"
                : "Sipariş Formunu Oluştur"}
          </Button>

          {isEditing && (
            <Button
              type="button"
              variant="ghost"
              disabled={deleting}
              onClick={handleDelete}
              className="w-full h-10 rounded-xl text-xs font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              {deleting ? "Siliniyor..." : "Bu Kaydı Sil"}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
