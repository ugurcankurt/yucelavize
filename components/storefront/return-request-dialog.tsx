"use client";

import { useState } from "react";
import { submitReturnRequest } from "@/app/actions/return-request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { RotateCcw } from "lucide-react";

const REASONS = [
  "Kargoda cam / kristal parça kırılmış",
  "Ürün beklentimi / mekanımı karşılamadı",
  "Yanlış ürün veya renk geldi",
  "Farklı bir modelle değişim istiyorum",
  "Diğer",
];

export function ReturnRequestDialog({ orderId }: { orderId: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [requestType, setRequestType] = useState<"return" | "exchange" | "broken_part">("broken_part");
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [iban, setIban] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await submitReturnRequest({
      orderId,
      requestType,
      reason,
      details,
      iban: requestType === "return" ? iban : undefined,
    });
    setLoading(false);

    if (res.error) {
      toast.add({ title: "Hata", description: res.error, type: "error" } as any);
    } else {
      toast.add({
        title: "Talep Alındı",
        description: "İade / değişim talebiniz ekibimize iletildi.",
        type: "success",
      } as any);
      setDetails("");
      setIban("");
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="rounded-xl border-border/80 h-11 px-4 font-bold w-full sm:w-auto"
          />
        }
      >
        <RotateCcw className="w-4 h-4 mr-1.5" /> İade / Parça Talebi
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            İade, Değişim veya Kırık Parça Talebi
          </DialogTitle>
          <DialogDescription>
            Sipariş #{orderId.split("-")[0].toUpperCase()} için talebinizi iletin. Ekibimiz en kısa sürede dönüş yapacaktır.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">
              Talep Türü
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "broken_part", label: "Kırık Parça" },
                { id: "exchange", label: "Değişim" },
                { id: "return", label: "İade" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRequestType(opt.id as any)}
                  className={`py-2.5 px-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    requestType === opt.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason" className="text-xs font-bold uppercase text-muted-foreground">
              Talep Nedeni
            </Label>
            <select
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="flex h-11 w-full rounded-xl border border-border bg-muted/50 px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {requestType === "return" && (
            <div className="space-y-2">
              <Label htmlFor="iban" className="text-xs font-bold uppercase text-muted-foreground">
                İade İçin IBAN Numaranız (İsteğe Bağlı)
              </Label>
              <Input
                id="iban"
                value={iban}
                onChange={(e) => setIban(e.target.value.toUpperCase())}
                placeholder="TR00 0000 0000 0000 0000 0000 00"
                className="h-11 rounded-xl bg-muted/50"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="details" className="text-xs font-bold uppercase text-muted-foreground">
              Açıklama *
            </Label>
            <Textarea
              id="details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Lütfen durumu kısaca açıklayın..."
              rows={4}
              className="rounded-xl bg-muted/50 resize-none"
              required
              minLength={10}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              className="rounded-xl"
            >
              Vazgeç
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="rounded-xl px-6 font-bold"
            >
              {loading ? "Gönderiliyor..." : "Talebi Gönder"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
