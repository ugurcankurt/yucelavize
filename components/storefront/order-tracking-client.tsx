"use client";

import { useActionState } from "react";
import { trackOrder, TrackedOrderResult } from "@/app/actions/order-tracking";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  ExternalLink,
  AlertCircle,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const initialState: TrackedOrderResult = {};

const STEPS = [
  { key: "pending", label: "Ödeme Bekleniyor", icon: Clock },
  { key: "confirmed", label: "Onaylandı / Hazırlanıyor", icon: Package },
  { key: "shipped", label: "Kargoya Verildi", icon: Truck },
  { key: "delivered", label: "Teslim Edildi", icon: CheckCircle2 },
];

export function OrderTrackingClient() {
  const [state, formAction, isPending] = useActionState(trackOrder, initialState);

  const currentStepIndex = state.order
    ? STEPS.findIndex((s) => s.key === state.order?.status)
    : -1;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-bold text-foreground mb-2">
          Sipariş Durumunu Sorgula
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          Üye girişi yapmadan sipariş numaranız ve siparişte kullandığınız e-posta adresiniz ile kargo durumunuzu öğrenebilirsiniz.
        </p>

        <form action={formAction} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="orderCode">Sipariş Numarası *</Label>
              <Input
                id="orderCode"
                name="orderCode"
                placeholder="Örn: A1B2C3D4"
                className="h-12 rounded-xl uppercase"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-posta Adresi *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="ornek@eposta.com"
                className="h-12 rounded-xl"
                required
              />
            </div>
          </div>

          {state.error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{state.error}</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-12 rounded-full font-bold text-base"
          >
            <Search className="w-4 h-4 mr-2" />
            {isPending ? "Sorgulanıyor..." : "Siparişi Sorgula"}
          </Button>
        </form>
      </div>

      {state.order && (
        <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 animate-in fade-in duration-300">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Sipariş No
              </p>
              <h3 className="text-2xl font-black text-foreground">
                #{state.order.shortId}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(state.order.createdAt).toLocaleDateString("tr-TR", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Toplam Tutar
              </p>
              <p className="text-2xl font-black text-primary">
                ₺{state.order.totalAmount.toLocaleString("tr-TR")}
              </p>
            </div>
          </div>

          {/* Status Timeline */}
          {state.order.status === "cancelled" ? (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-destructive">
              <XCircle className="w-6 h-6 shrink-0" />
              <div>
                <p className="font-bold">Sipariş İptal Edildi</p>
                <p className="text-xs opacity-90">
                  Bu sipariş iptal edilmiştir. Sorularınız için bizimle iletişime geçebilirsiniz.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isDone = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;
                return (
                  <div
                    key={step.key}
                    className={`p-3.5 rounded-2xl border text-center flex flex-col items-center gap-2 transition-all ${
                      isCurrent
                        ? "border-primary bg-primary/10 text-primary ring-1 ring-primary"
                        : isDone
                          ? "border-success/30 bg-success/5 text-success"
                          : "border-border bg-muted/20 text-muted-foreground opacity-60"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs font-bold leading-tight">
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Cargo Info */}
          {(state.order.shippingCompany || state.order.trackingNumber) && (
            <div className="p-4 rounded-2xl bg-muted/40 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Kargo Bilgileri
                </p>
                {state.order.shippingCompany && (
                  <p className="text-sm font-bold text-foreground">
                    Firma: {state.order.shippingCompany}
                  </p>
                )}
                {state.order.trackingNumber && (
                  <p className="text-sm font-mono font-semibold text-foreground">
                    Takip No: {state.order.trackingNumber}
                  </p>
                )}
              </div>
              {state.order.trackingUrl && (
                <Button
                  nativeButton={false}
                  size="sm"
                  className="rounded-full font-bold"
                  render={
                    <a
                      href={state.order.trackingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  Kargoyu Takip Et <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
                </Button>
              )}
            </div>
          )}

          {/* Live International ShipEntegra Cargo Timeline */}
          {state.order.shipEntegraTracking && (
            <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Canlı Yurt Dışı Kargo Hareketleri (ShipEntegra)
                </p>
                {state.order.shipEntegraTracking.lastMileTrackingNumber && (
                  <span className="text-xs font-mono font-semibold text-foreground bg-background px-2 py-0.5 rounded border">
                    {state.order.shipEntegraTracking.lastMileCarrier || "Yerel Kargo"}:{" "}
                    {state.order.shipEntegraTracking.lastMileTrackingNumber}
                  </span>
                )}
              </div>
              {state.order.shipEntegraTracking.summary && (
                <p className="text-sm font-semibold text-foreground">
                  {state.order.shipEntegraTracking.summary}
                </p>
              )}
              {state.order.shipEntegraTracking.activities.length > 0 && (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {state.order.shipEntegraTracking.activities.map((act, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 text-xs bg-background rounded-xl px-3.5 py-2.5 border border-border/60"
                    >
                      <span className="font-medium text-foreground">{act.event}</span>
                      <span className="text-muted-foreground font-mono text-[11px] shrink-0">
                        {act.date}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Items */}
          {state.order.items.length > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-bold text-foreground">
                Sipariş İçeriği ({state.order.items.length} Kalem)
              </h4>
              <div className="divide-y divide-border/60 border border-border rounded-2xl overflow-hidden">
                {state.order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-4 p-3.5 bg-background"
                  >
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-muted border border-border shrink-0">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <Package className="w-6 h-6 text-muted-foreground m-auto mt-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-foreground truncate">
                        {item.name}
                      </p>
                      {item.variation && (
                        <p className="text-xs font-semibold text-primary mt-0.5">
                          Seçenek: {item.variation}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {item.quantity} adet × ₺
                        {item.unitPrice.toLocaleString("tr-TR")}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <Badge variant="secondary" className="font-bold">
                        ₺{(item.quantity * item.unitPrice).toLocaleString("tr-TR")}
                      </Badge>
                      {item.reviewUrl && (
                        <Button
                          nativeButton={false}
                          size="sm"
                          className="h-8 rounded-full text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white"
                          render={<Link href={item.reviewUrl} />}
                        >
                          <Star className="w-3 h-3 mr-1 fill-white" />
                          Değerlendir
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
