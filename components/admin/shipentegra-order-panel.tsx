"use client";

import { useState, useTransition } from "react";
import {
  adminCalculateShipEntegraRates,
  adminCreateShipEntegraLabel,
  adminCreateShipEntegraOrder,
  adminFetchShipEntegraTracking,
  adminMarkShipEntegraEtgb,
} from "@/app/actions/shipentegra";
import { SHIPPING_COUNTRIES, getCountryByCode } from "@/lib/data/countries";
import type {
  ShipEntegraRateQuote,
  ShipEntegraTrackingResult,
} from "@/lib/shipentegra";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import {
  Globe,
  Calculator,
  Send,
  Printer,
  FileText,
  RefreshCw,
  Loader2,
  CheckCircle2,
  Package,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface ShipEntegraOrderPanelProps {
  order: {
    id: string;
    customer_name: string;
    customer_email?: string | null;
    customer_phone?: string | null;
    shipping_address: string;
    shipping_country?: string | null;
    shipping_cost?: number | null;
    shipping_service?: string | null;
    shipping_metadata?: Record<string, any> | null;
    shipentegra_order_id?: number | null;
    shipentegra_label_url?: string | null;
    shipentegra_invoice_url?: string | null;
    tracking_number?: string | null;
  };
  defaultPackage: {
    width: number;
    height: number;
    length: number;
    weight: number;
    hsCode: string;
  };
}

export function ShipEntegraOrderPanel({
  order,
  defaultPackage,
}: ShipEntegraOrderPanelProps) {
  const isAlreadyInternational =
    (order.shipping_country && order.shipping_country !== "TR") ||
    Boolean(order.shipentegra_order_id);

  const [isOpen, setIsOpen] = useState<boolean>(isAlreadyInternational);
  const [isPending, startTransition] = useTransition();

  const savedRecipient = order.shipping_metadata?.recipient || {};
  const savedPkg = order.shipping_metadata?.packageEstimate || {};

  // Recipient state
  const initialCountry =
    savedRecipient.country ||
    (order.shipping_country && order.shipping_country !== "TR"
      ? order.shipping_country
      : "DE");
  const initialCountryInfo = getCountryByCode(initialCountry);
  const [country, setCountry] = useState<string>(initialCountry);
  const [name, setName] = useState<string>(
    savedRecipient.name || order.customer_name || ""
  );
  const [address1, setAddress1] = useState<string>(
    savedRecipient.address1 || order.shipping_address.slice(0, 70) || ""
  );
  const [address2, setAddress2] = useState<string>(
    savedRecipient.address2 || ""
  );
  const [city, setCity] = useState<string>(savedRecipient.city || "");
  const [stateRegion, setStateRegion] = useState<string>(
    savedRecipient.state || ""
  );
  const [zipCode, setZipCode] = useState<string>(savedRecipient.zipCode || "");
  const [phone, setPhone] = useState<string>(
    savedRecipient.phone || order.customer_phone || ""
  );
  const [email, setEmail] = useState<string>(
    savedRecipient.email || order.customer_email || ""
  );

  // Package & customs state
  const [width, setWidth] = useState<number>(
    Number(savedPkg.width) || defaultPackage.width
  );
  const [height, setHeight] = useState<number>(
    Number(savedPkg.height) || defaultPackage.height
  );
  const [length, setLength] = useState<number>(
    Number(savedPkg.length) || defaultPackage.length
  );
  const [weight, setWeight] = useState<number>(
    Number(savedPkg.weight) || defaultPackage.weight
  );
  const [hsCode, setHsCode] = useState<string>(
    order.shipping_metadata?.hsCode || defaultPackage.hsCode || "940511"
  );
  const [currency, setCurrency] = useState<"EUR" | "USD" | "GBP" | "TRY">(
    order.shipping_metadata?.currency || initialCountryInfo.defaultInvoiceCurrency
  );
  const [shippingType, setShippingType] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(
    order.shipping_metadata?.shippingType || 1
  );
  const [vatNumber, setVatNumber] = useState<string>("");

  // Quotes & carrier selection
  const [quotes, setQuotes] = useState<ShipEntegraRateQuote[]>([]);
  const [selectedCarrier, setSelectedCarrier] = useState<string>(
    order.shipping_service || "shipentegra-karayolu"
  );
  const [verpackg, setVerpackg] = useState<-1 | 1 | 2>(1);
  const [insurance, setInsurance] = useState<boolean>(false);

  // Created ShipEntegra records (live state so UI updates immediately)
  const [seOrderId, setSeOrderId] = useState<number | null>(
    order.shipentegra_order_id || null
  );
  const [labelUrl, setLabelUrl] = useState<string | null>(
    order.shipentegra_label_url || null
  );
  const [invoiceUrl, setInvoiceUrl] = useState<string | null>(
    order.shipentegra_invoice_url || null
  );
  const [trackingNo, setTrackingNo] = useState<string | null>(
    order.tracking_number || null
  );

  // Live tracking activities
  const [trackingData, setTrackingData] =
    useState<ShipEntegraTrackingResult | null>(null);

  // ETGB form
  const [showEtgb, setShowEtgb] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [etgbTitle, setEtgbTitle] = useState("Yucel Avize");
  const [etgbTaxId, setEtgbTaxId] = useState("");

  const volumetric = Math.round(((width * height * length) / 5000) * 100) / 100;
  const billableKgDesi = Math.max(weight, volumetric);

  const handleCalculateRates = () => {
    startTransition(async () => {
      const res = await adminCalculateShipEntegraRates({
        country,
        width,
        height,
        length,
        weight,
      });
      if ("error" in res && res.error) {
        toast.add({ title: "Hata", description: res.error, type: "error" } as any);
      } else if ("quotes" in res && res.quotes) {
        setQuotes(res.quotes);
        if (
          res.quotes.length > 0 &&
          !res.quotes.some((q) => q.carrier === selectedCarrier)
        ) {
          setSelectedCarrier(res.quotes[0].carrier);
        }
        toast.add({
          title: "Fiyatlar Güncellendi",
          description: `${res.quotes.length} ShipEntegra servisi listelendi (${res.kgDesi} desi/kg).`,
          type: "success",
        } as any);
      }
    });
  };

  const handleCreateOrder = () => {
    if (!name.trim() || !address1.trim() || !city.trim() || !zipCode.trim()) {
      toast.add({
        title: "Eksik Bilgi",
        description: "Alıcı adı, adres, şehir ve posta kodu zorunludur.",
        type: "error",
      } as any);
      return;
    }

    startTransition(async () => {
      const res = await adminCreateShipEntegraOrder({
        orderId: order.id,
        currency,
        shippingType,
        hsCode,
        vatNumber: vatNumber || undefined,
        shipTo: {
          name,
          address1,
          address2: address2 || undefined,
          city,
          state: stateRegion || undefined,
          zipCode,
          country,
          phone: phone || undefined,
          email: email || undefined,
        },
        packageInfo: {
          width,
          height,
          length,
          weight,
          packageQuantity: 1,
        },
      });

      if (res.error) {
        toast.add({ title: "ShipEntegra Hatası", description: res.error, type: "error" } as any);
      } else if (res.shipEntegraOrder) {
        setSeOrderId(res.shipEntegraOrder.id);
        toast.add({
          title: "ShipEntegra Siparişi Oluşturuldu",
          description: `ShipEntegra Sipariş ID: #${res.shipEntegraOrder.id}`,
          type: "success",
        } as any);
      }
    });
  };

  const handleCreateLabel = () => {
    if (!seOrderId) return;
    startTransition(async () => {
      const res = await adminCreateShipEntegraLabel({
        orderId: order.id,
        shipEntegraOrderId: seOrderId,
        carrierValue: selectedCarrier,
        country,
        verpackg: country === "DE" ? verpackg : -1,
        insurance,
        currency,
        weight,
        iossNumber: vatNumber || undefined,
      });

      if (res.error) {
        toast.add({ title: "Etiket Hatası", description: res.error, type: "error" } as any);
      } else if (res.labelResult) {
        setLabelUrl(
          res.labelResult.label || res.labelResult.shipEntegraLabel || null
        );
        setInvoiceUrl(res.labelResult.invoice || null);
        if (res.labelResult.trackingNumber) {
          setTrackingNo(res.labelResult.trackingNumber);
        }
        toast.add({
          title: "Etiket ve Fatura Oluşturuldu",
          description: res.labelResult.trackingNumber
            ? `Takip No: ${res.labelResult.trackingNumber}`
            : res.labelResult.message,
          type: "success",
        } as any);
      }
    });
  };

  const handleFetchTracking = () => {
    if (!trackingNo) return;
    startTransition(async () => {
      const res = await adminFetchShipEntegraTracking(trackingNo);
      if (res.error) {
        toast.add({ title: "Takip Bilgisi", description: res.error, type: "error" } as any);
      } else if (res.tracking) {
        setTrackingData(res.tracking);
      }
    });
  };

  const handleMarkEtgb = () => {
    if (!seOrderId) return;
    startTransition(async () => {
      const res = await adminMarkShipEntegraEtgb({
        orderId: order.id,
        shipEntegraOrderId: seOrderId,
        mark: true,
        invoiceNumber: invoiceNumber || undefined,
        invoiceDate: invoiceDate || undefined,
        title: etgbTitle || undefined,
        taxId: etgbTaxId || undefined,
      });
      if (res.error) {
        toast.add({ title: "ETGB Hatası", description: res.error, type: "error" } as any);
      } else {
        toast.add({
          title: "ETGB İşaretlendi",
          description: res.message,
          type: "success",
        } as any);
        setShowEtgb(false);
      }
    });
  };

  const exportCountries = SHIPPING_COUNTRIES.filter((c) => c.code !== "TR");

  return (
    <div className="bg-white dark:bg-black border rounded-xl shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-base text-foreground">
                ShipEntegra Yurt Dışı Kargo
              </span>
              {seOrderId ? (
                <Badge className="bg-emerald-600 text-white">
                  SE #{seOrderId}
                </Badge>
              ) : order.shipping_country && order.shipping_country !== "TR" ? (
                <Badge variant="secondary">
                  Hedef: {order.shipping_country}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs">
                  Avrupa / Global Gönderi
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Canlı fiyat sorgula, ShipEntegra siparişi aç, barkod etiketi &amp; ETGB yönet
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
        )}
      </button>

      {isOpen && (
        <div className="px-6 pb-6 pt-2 border-t space-y-6">
          {/* Created Label / Invoice / Tracking Summary */}
          {seOrderId && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ShipEntegra Siparişi Aktif (#{seOrderId})</span>
                </div>
                {trackingNo && (
                  <span className="text-xs font-mono font-bold bg-background px-2.5 py-1 rounded-md border">
                    Takip: {trackingNo}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {labelUrl && (
                  <Button
                    nativeButton={false}
                    size="sm"
                    className="gap-1.5 font-bold"
                    render={
                      <a href={labelUrl} target="_blank" rel="noopener noreferrer" />
                    }
                  >
                    <Printer className="w-4 h-4" /> Kargo Etiketi (PDF)
                  </Button>
                )}
                {invoiceUrl && (
                  <Button
                    nativeButton={false}
                    size="sm"
                    variant="outline"
                    className="gap-1.5 font-bold"
                    render={
                      <a href={invoiceUrl} target="_blank" rel="noopener noreferrer" />
                    }
                  >
                    <FileText className="w-4 h-4" /> Ticari Fatura (PDF)
                  </Button>
                )}
                {trackingNo && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={handleFetchTracking}
                    className="gap-1.5 font-semibold"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${isPending ? "animate-spin" : ""}`}
                    />
                    Canlı Hareketleri Sorgula
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setShowEtgb((p) => !p)}
                  className="gap-1.5 font-semibold"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> ETGB İşaretle
                </Button>
              </div>

              {/* ETGB Form */}
              {showEtgb && (
                <div className="pt-3 mt-2 border-t border-emerald-500/20 space-y-3">
                  <p className="text-xs font-semibold text-foreground">
                    Mikro İhracat (ETGB) Bilgileri
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">E-Arşiv / E-Fatura No</Label>
                      <Input
                        value={invoiceNumber}
                        onChange={(e) => setInvoiceNumber(e.target.value)}
                        placeholder="Örn: YCL2026000000001"
                        className="h-9 bg-background"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Fatura Tarihi</Label>
                      <Input
                        type="date"
                        value={invoiceDate}
                        onChange={(e) => setInvoiceDate(e.target.value)}
                        className="h-9 bg-background"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Firma Ünvanı</Label>
                      <Input
                        value={etgbTitle}
                        onChange={(e) => setEtgbTitle(e.target.value)}
                        className="h-9 bg-background"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Vergi No (VKN / TCKN)</Label>
                      <Input
                        value={etgbTaxId}
                        onChange={(e) => setEtgbTaxId(e.target.value)}
                        placeholder="10 veya 11 hane"
                        className="h-9 bg-background"
                      />
                    </div>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isPending}
                    onClick={handleMarkEtgb}
                  >
                    {isPending ? "Gönderiliyor..." : "ETGB Olarak İşaretle"}
                  </Button>
                </div>
              )}

              {/* Live Tracking Activities */}
              {trackingData && (
                <div className="pt-3 mt-2 border-t border-emerald-500/20 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-foreground">
                      Durum: {trackingData.summary || trackingData.status || "-"}
                    </span>
                    {trackingData.lastMileTrackingNumber && (
                      <span className="text-muted-foreground font-mono">
                        Yerel Taşıyıcı ({trackingData.lastMileCarrier || "Kargo"}):{" "}
                        {trackingData.lastMileTrackingNumber}
                      </span>
                    )}
                  </div>
                  {trackingData.activities.length > 0 && (
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {trackingData.activities.map((act, idx) => (
                        <div
                          key={idx}
                          className="flex items-start justify-between gap-3 text-xs bg-background/80 rounded-lg px-3 py-2 border"
                        >
                          <span className="font-medium text-foreground">
                            {act.event}
                          </span>
                          <span className="text-muted-foreground shrink-0 font-mono text-[11px]">
                            {act.date}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Package & Rate Calculator */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Package className="w-4 h-4 text-primary" />
                <span>Koli Ölçüleri &amp; Canlı Fiyat Hesaplama</span>
              </div>
              <span className="text-xs text-muted-foreground">
                Desi: <strong>{volumetric}</strong> · Ücretlendirilen:{" "}
                <strong className="text-primary">{billableKgDesi} kg/desi</strong>
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Hedef Ülke</Label>
                <select
                  value={country}
                  onChange={(e) => {
                    const nextCountry = e.target.value;
                    setCountry(nextCountry);
                    const info = getCountryByCode(nextCountry);
                    setCurrency(info.defaultInvoiceCurrency);
                  }}
                  className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs font-medium"
                >
                  {exportCountries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.flag} {c.code} - {c.name.split(" (")[0]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">En (cm)</Label>
                <Input
                  type="number"
                  min={1}
                  max={300}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value) || 1)}
                  className="h-9"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Boy (cm)</Label>
                <Input
                  type="number"
                  min={1}
                  max={300}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value) || 1)}
                  className="h-9"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Uzunluk (cm)</Label>
                <Input
                  type="number"
                  min={1}
                  max={300}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value) || 1)}
                  className="h-9"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Ağırlık (kg)</Label>
                <Input
                  type="number"
                  step="0.1"
                  min={0.1}
                  max={1000}
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value) || 0.1)}
                  className="h-9"
                />
              </div>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={handleCalculateRates}
              className="gap-2 font-semibold"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Calculator className="w-4 h-4" />
              )}
              ShipEntegra Canlı Fiyatları Hesapla
            </Button>

            {quotes.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {quotes.map((q) => {
                  const active = selectedCarrier === q.carrier;
                  return (
                    <button
                      key={q.carrier}
                      type="button"
                      onClick={() => setSelectedCarrier(q.carrier)}
                      className={`text-left p-3 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                        active
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:border-primary/40"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-foreground truncate">
                          {q.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {q.estimatedDays}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-black text-foreground">
                          ${q.totalUsd.toFixed(2)}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          ₺{q.totalTry.toLocaleString("tr-TR")}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Step 1: Create ShipEntegra Order (if not yet created) */}
          {!seOrderId ? (
            <div className="space-y-4 pt-4 border-t">
              <h4 className="font-semibold text-sm">
                1. Adım: Alıcı &amp; Gümrük Bilgileriyle ShipEntegra Siparişi Oluştur
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Alıcı Ad Soyad *</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Alıcı Telefon</Label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Adres Satırı 1 *</Label>
                  <Input
                    value={address1}
                    onChange={(e) => setAddress1(e.target.value)}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Adres Satırı 2 (Opsiyonel)</Label>
                  <Input
                    value={address2}
                    onChange={(e) => setAddress2(e.target.value)}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Şehir (City) *</Label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Örn: Berlin"
                    className="h-9"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Posta Kodu *</Label>
                    <Input
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      placeholder="10115"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Eyalet (Ops.)</Label>
                    <Input
                      value={stateRegion}
                      onChange={(e) => setStateRegion(e.target.value)}
                      className="h-9"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Alıcı E-posta</Label>
                  <Input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">GTİP / HS Kodu (Avize: 940511)</Label>
                  <Input
                    value={hsCode}
                    onChange={(e) => setHsCode(e.target.value)}
                    placeholder="940511"
                    className="h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Gümrük / Gönderim Tipi</Label>
                  <select
                    value={shippingType}
                    onChange={(e) =>
                      setShippingType(
                        Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6 | 7
                      )
                    }
                    className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs"
                  >
                    <option value={1}>1 - ShipEntegra DDP (Vergi Ödenmiş)</option>
                    <option value={2}>2 - DDU (Alıcı Ödemeli Gümrük)</option>
                    <option value={4}>4 - ShipEntegra IOSS (&lt;150€ AB)</option>
                    <option value={3}>3 - Kendi IOSS Numaram</option>
                    <option value={5}>5 - HMRC (İngiltere)</option>
                    <option value={6}>6 - Diğer</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Fatura Döviz</Label>
                    <select
                      value={currency}
                      onChange={(e) =>
                        setCurrency(
                          e.target.value as "EUR" | "USD" | "GBP" | "TRY"
                        )
                      }
                      className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs"
                    >
                      <option value="EUR">EUR (€)</option>
                      <option value="USD">USD ($)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="TRY">TRY (₺)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">IOSS / VAT No (Ops.)</Label>
                    <Input
                      value={vatNumber}
                      onChange={(e) => setVatNumber(e.target.value)}
                      placeholder="IM..."
                      className="h-9"
                    />
                  </div>
                </div>
              </div>

              <Button
                type="button"
                disabled={isPending}
                onClick={handleCreateOrder}
                className="w-full font-bold gap-2"
              >
                {isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                ShipEntegra&apos;ya Gönder (Sipariş Oluştur)
              </Button>
            </div>
          ) : (
            /* Step 2: Label Generation for Created ShipEntegra Order */
            !labelUrl && (
              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-semibold text-sm">
                  2. Adım: Taşıyıcı Seç ve Kargo Etiketi (PDF) Oluştur
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Taşıyıcı Servis</Label>
                    <Input
                      value={selectedCarrier}
                      onChange={(e) => setSelectedCarrier(e.target.value)}
                      placeholder="Örn: shipentegra-karayolu"
                      className="h-9 font-mono text-xs"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Yukarıdan &quot;Canlı Fiyatları Hesapla&quot; diyerek servis seçebilirsiniz.
                    </p>
                  </div>

                  {country === "DE" && (
                    <div className="space-y-1">
                      <Label className="text-xs">Almanya VerpackG Seçeneği</Label>
                      <select
                        value={verpackg}
                        onChange={(e) =>
                          setVerpackg(Number(e.target.value) as -1 | 1 | 2)
                        }
                        className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs"
                      >
                        <option value={1}>
                          1 - Ambalaj yasası sürecini kendim yönetiyorum
                        </option>
                        <option value={2}>
                          2 - ShipEntegra yönetsin (ek ücret uygulanır)
                        </option>
                      </select>
                    </div>
                  )}
                </div>

                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={insurance}
                    onChange={(e) => setInsurance(e.target.checked)}
                    className="rounded border-border"
                  />
                  Gönderiye ShipEntegra kargo sigortası ekle
                </label>

                <Button
                  type="button"
                  disabled={isPending || !selectedCarrier.trim()}
                  onClick={handleCreateLabel}
                  className="w-full font-bold gap-2"
                >
                  {isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Printer className="w-4 h-4" />
                  )}
                  Etiket &amp; Ticari Fatura Oluştur
                </Button>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
