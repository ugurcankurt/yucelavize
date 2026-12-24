import { Truck, ShieldCheck, RotateCcw, ListChecks } from "lucide-react";

interface ProductSpecsAndTrustProps {
  sku?: string | null;
  categoryName: string;
  stock: number;
  features?: Record<string, any> | null;
}

export function ProductSpecsAndTrust({
  sku,
  categoryName,
  stock,
  features,
}: ProductSpecsAndTrustProps) {
  const dimensions = features?.dimensions;
  const dimensionParts: string[] = [];
  if (dimensions?.width) dimensionParts.push(`En: ${dimensions.width} cm`);
  if (dimensions?.height) dimensionParts.push(`Boy: ${dimensions.height} cm`);
  if (dimensions?.depth) dimensionParts.push(`Derinlik: ${dimensions.depth} cm`);

  const variations: string[] =
    features?.variations || features?.colors || [];

  const specs: { label: string; value: string }[] = [
    { label: "Marka", value: "Yücel Avize" },
    { label: "Kategori", value: categoryName },
    ...(sku ? [{ label: "Ürün Kodu (SKU)", value: sku }] : []),
    ...(dimensionParts.length > 0
      ? [{ label: "Ölçüler", value: dimensionParts.join(" · ") }]
      : []),
    ...(variations.length > 0
      ? [{ label: "Seçenekler", value: variations.join(", ") }]
      : []),
    {
      label: "Stok Durumu",
      value: stock > 0 ? "Stokta Var (Hızlı Gönderim)" : "Tükendi",
    },
    { label: "Teslimat", value: "1-4 İş Günü · Ücretsiz Kargo" },
  ];

  // Include any additional simple string attributes from features
  const ignoredKeys = new Set([
    "dimensions",
    "variations",
    "colors",
    "colorMapping",
    "variationMapping",
  ]);
  if (features && typeof features === "object") {
    for (const [key, val] of Object.entries(features)) {
      if (ignoredKeys.has(key) || typeof val !== "string" || !val.trim()) continue;
      const formattedLabel = key.charAt(0).toUpperCase() + key.slice(1);
      specs.push({ label: formattedLabel, value: val.trim() });
    }
  }

  return (
    <div className="space-y-6 mt-8">
      {/* Trust Badges */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 flex flex-col items-center text-center gap-1.5">
          <Truck className="w-5 h-5 text-primary" />
          <span className="text-xs font-bold text-foreground leading-tight">
            Ücretsiz Kargo
          </span>
          <span className="text-[11px] text-muted-foreground leading-tight hidden sm:inline">
            Tüm Türkiye&apos;ye
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 flex flex-col items-center text-center gap-1.5">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span className="text-xs font-bold text-foreground leading-tight">
            Güvenli Alışveriş
          </span>
          <span className="text-[11px] text-muted-foreground leading-tight hidden sm:inline">
            256-Bit SSL koruma
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-muted/40 border border-border/60 flex flex-col items-center text-center gap-1.5">
          <RotateCcw className="w-5 h-5 text-primary" />
          <span className="text-xs font-bold text-foreground leading-tight">
            14 Gün İade
          </span>
          <span className="text-[11px] text-muted-foreground leading-tight hidden sm:inline">
            Kolay değişim
          </span>
        </div>
      </div>

      {/* Technical Specs Table */}
      <div className="rounded-2xl border border-border/70 bg-card overflow-hidden">
        <div className="px-5 py-3.5 bg-muted/30 border-b border-border/60 flex items-center gap-2">
          <ListChecks className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-bold text-foreground">
            Teknik Özellikler &amp; Teslimat
          </h3>
        </div>
        <dl className="divide-y divide-border/50">
          {specs.map((spec) => (
            <div
              key={spec.label}
              className="px-5 py-3 grid grid-cols-12 gap-2 text-xs sm:text-sm"
            >
              <dt className="col-span-5 text-muted-foreground font-medium">
                {spec.label}
              </dt>
              <dd className="col-span-7 text-foreground font-semibold text-right">
                {spec.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
