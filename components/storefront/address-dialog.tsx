"use client";
import { useState } from "react";
import { Plus, ChevronDown } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { addAddress } from "@/app/actions/account";
import { SHIPPING_COUNTRIES, getCountryByCode } from "@/lib/data/countries";

export function AddressDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [country, setCountry] = useState<string>("TR");

  const countryInfo = getCountryByCode(country);
  const isInternational = country !== "TR";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const formData = new FormData(e.currentTarget);
    const result = await addAddress(formData);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      setCountry("TR");
      setOpen(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            className={buttonVariants({
              className:
                "rounded-full bg-foreground hover:bg-background text-background font-semibold",
            })}
          />
        }
      >
        <Plus className="w-4 h-4 mr-2" /> Yeni Adres Ekle
      </DialogTrigger>
      <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden border-0">
        <div className="px-6 py-4 border-b border-border bg-muted">
          <DialogTitle className="text-xl font-bold">Yeni Adres Ekle</DialogTitle>
          <DialogDescription className="text-muted-foreground mt-1">
            Türkiye, İngiltere veya Avrupa/Yurt dışı teslimat adresinizi kaydedin.
          </DialogDescription>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 text-sm font-medium text-destructive bg-destructive/10 border border-destructive/20 rounded-xl">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="country" className="text-muted-foreground">
              Ülke
            </Label>
            <div className="relative">
              <select
                id="country"
                name="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
                className="flex h-10 w-full appearance-none rounded-md border border-input bg-muted px-3 pr-9 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {SHIPPING_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title" className="text-muted-foreground">
              Adres Başlığı
            </Label>
            <Input
              id="title"
              name="title"
              required
              placeholder="Ev, İş, Almanya Ev vb."
              className="bg-muted"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-muted-foreground">
                Ad Soyad
              </Label>
              <Input
                id="fullName"
                name="fullName"
                required
                placeholder="Teslim alacak kişi"
                className="bg-muted"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-muted-foreground">
                Telefon
              </Label>
              <Input
                id="phone"
                name="phone"
                required
                placeholder={countryInfo.phonePlaceholder}
                className="bg-muted"
              />
            </div>
          </div>

          <div className={isInternational ? "grid grid-cols-2 gap-4" : "space-y-2"}>
            <div className="space-y-2">
              <Label htmlFor="city" className="text-muted-foreground">
                {isInternational ? "Şehir (City)" : "İl / İlçe"}
              </Label>
              <Input
                id="city"
                name="city"
                required
                minLength={2}
                placeholder={isInternational ? "Londra, Berlin, Amsterdam..." : "İstanbul / Kadıköy"}
                className="bg-muted"
              />
            </div>
            {isInternational && (
              <div className="space-y-2">
                <Label htmlFor="state" className="text-muted-foreground">
                  {countryInfo.requiresState ? "Eyalet (State) *" : "Eyalet / Bölge (Ops.)"}
                </Label>
                <Input
                  id="state"
                  name="state"
                  required={Boolean(countryInfo.requiresState)}
                  placeholder={countryInfo.requiresState ? "NY, CA, ON" : "NRW, Bayern"}
                  className="bg-muted"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="addressLine" className="text-muted-foreground">
              Açık Adres
            </Label>
            <Input
              id="addressLine"
              name="addressLine"
              required
              minLength={5}
              placeholder={
                isInternational
                  ? "Musterstrasse 12, Apt 4"
                  : "Mahalle, sokak, bina no, daire..."
              }
              className="bg-muted"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="zipCode" className="text-muted-foreground">
              {isInternational ? "Posta Kodu (Postal / ZIP) *" : "Posta Kodu (İsteğe Bağlı)"}
            </Label>
            <Input
              id="zipCode"
              name="zipCode"
              required={isInternational}
              placeholder={countryInfo.postalPlaceholder}
              className="bg-muted"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-full"
            >
              İptal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6"
            >
              {loading ? "Ekleniyor..." : "Kaydet"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
