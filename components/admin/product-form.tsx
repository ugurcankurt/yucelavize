"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { UploadCloud, X, Sparkles, Check } from "lucide-react";
import Image from "next/image";
import { Loader2, Plus, GripVertical } from "lucide-react";
import { convertToWebP } from "@/lib/utils/image";
import { SeoAnalyzerPanel } from "@/components/admin/seo-analyzer-panel";

export function ProductForm({ initialData = null }: { initialData?: any }) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [images, setImages] = useState<{ file: File; preview: string }[]>([]);
  const [existingImages, setExistingImages] = useState<string[]>(
    initialData?.images || [],
  );
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>(
    [],
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    initialData?.category_id || "",
  );
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const [liveName, setLiveName] = useState<string>(initialData?.name || "");
  const [liveDesc, setLiveDesc] = useState<string>(initialData?.description || "");
  const [selectedVariations, setSelectedVariations] = useState<string[]>(
    initialData?.features?.variations || initialData?.features?.colors || [],
  );
  const [variationMapping, setVariationMapping] = useState<Record<string, string>>(
    initialData?.features?.variationMapping || initialData?.features?.colorMapping || {},
  );
  const [newVariation, setNewVariation] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const widthRef = useRef<HTMLInputElement>(null);
  const heightRef = useRef<HTMLInputElement>(null);
  const depthRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase
        .from("categories")
        .select("id, name, slug")
        .order("name");
      if (data) setCategories(data);
      setInitialLoading(false);
    }
    fetchCategories();
  }, [supabase]);
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setLoading(true);
      const newImages: { file: File; preview: string }[] = [];
      for (let i = 0; i < e.target.files.length; i++) {
        const file = e.target.files[i];
        try {
          const webpFile = await convertToWebP(file, { maxWidth: 1200, maxHeight: 1200, quality: 0.8 });
          newImages.push({
            file: webpFile,
            preview: URL.createObjectURL(webpFile),
          });
        } catch (error) {
          console.error("WebP dönüşüm hatası:", error);
        }
      }
      setImages((prev) => [...prev, ...newImages]);
      setLoading(false);
    }
  };
  const removeNewImage = (index: number) => {
    const removedPreview = images[index]?.preview;
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (removedPreview) {
      setVariationMapping((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(next)) {
          if (next[key] === removedPreview) delete next[key];
        }
        return next;
      });
    }
  };
  const removeExistingImage = (index: number) => {
    const removedUrl = existingImages[index];
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
    if (removedUrl) {
      setVariationMapping((prev) => {
        const next = { ...prev };
        for (const key of Object.keys(next)) {
          if (next[key] === removedUrl) delete next[key];
        }
        return next;
      });
    }
  };
  const removeVariation = (varId: string) => {
    setSelectedVariations((prev) => prev.filter((c) => c !== varId));
    setVariationMapping((prev) => {
      const next = { ...prev };
      delete next[varId];
      return next;
    });
  };
  const handleAddVariation = () => {
    if (newVariation.trim() && !selectedVariations.includes(newVariation.trim())) {
      setSelectedVariations([...selectedVariations, newVariation.trim()]);
      setNewVariation("");
    }
  };
  const generateAIDescription = async () => {
    const name = nameRef.current?.value;
    const catId = categoryRef.current?.value;
    if (!name || !catId) {
      alert(
        "Lütfen AI'ın açıklama yazabilmesi için önce 'Ürün Adı' ve 'Kategori' alanlarını doldurun.",
      );
      return;
    }
    const categoryName = categories.find((c) => c.id === catId)?.name || "";
    setGeneratingDesc(true);
    try {
      const res = await fetch("/api/generate-description", {
        method: "POST",
        body: JSON.stringify({
          productName: name,
          categoryName,
          width: widthRef.current?.value,
          height: heightRef.current?.value,
          depth: depthRef.current?.value,
        }),
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      if (descRef.current) descRef.current.value = data.description;
      setLiveDesc(data.description || "");
    } catch (err: any) {
      alert("Açıklama üretilirken hata oluştu:" + err.message);
    } finally {
      setGeneratingDesc(false);
    }
  };
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const slug =
      (formData.get("name") as string)
        .replace(/İ/g, "i")
        .replace(/I/g, "i")
        .toLocaleLowerCase("tr-TR")
        .replace(/ğ/g, "g")
        .replace(/ü/g, "u")
        .replace(/ş/g, "s")
        .replace(/ı/g, "i")
        .replace(/ö/g, "o")
        .replace(/ç/g, "c")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "") +
      (initialData ? "" : "-" + Date.now().toString().slice(-4));
    // add random suffix for new products to avoid collision

    // 1. Upload new images to Supabase Storage
    const newImageUrls: string[] = [];
    const previewToFinalUrlMap: Record<string, string> = {};
    for (const img of images) {
      const fileName = `${slug}-${Date.now()}-${Math.random().toString(36).substring(7)}.webp`;
      const { data, error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, img.file, { cacheControl: "3600", upsert: false });
      if (uploadError) {
        console.error("Görsel yüklenemedi:", uploadError);
        continue;
      }
      if (data) {
        const { data: publicUrlData } = supabase.storage
          .from("product-images")
          .getPublicUrl(data.path);
        newImageUrls.push(publicUrlData.publicUrl);
        previewToFinalUrlMap[img.preview] = publicUrlData.publicUrl;
      }
    }
    const allImages = [...existingImages, ...newImageUrls];
    // Build final variation mapping (keep only URLs that still exist in allImages)
    const finalVariationMapping: Record<string, string> = {};
    for (const variation of selectedVariations) {
      const mappedVal = variationMapping[variation];
      if (mappedVal) {
        const resolvedUrl = previewToFinalUrlMap[mappedVal] || mappedVal;
        if (allImages.includes(resolvedUrl)) {
          finalVariationMapping[variation] = resolvedUrl;
        }
      }
    }
    const {
      colors: _legacyColors,
      colorMapping: _legacyColorMapping,
      ...restFeatures
    } = (initialData?.features || {}) as Record<string, any>;

    // 2. Prepare payload
    const payload = {
      name: formData.get("name") as string,
      slug: initialData ? initialData.slug : slug,
      description: formData.get("description") as string,
      price: parseFloat(formData.get("price") as string),
      discounted_price: formData.get("discounted_price") ? parseFloat(formData.get("discounted_price") as string) : null,
      stock: parseInt(formData.get("stock") as string, 10),
      sku: formData.get("sku") as string,
      images: allImages,
      category_id: formData.get("category_id") as string,
      features: {
        ...restFeatures,
        variations: selectedVariations,
        variationMapping: finalVariationMapping,
        dimensions: {
          width: widthRef.current?.value || null,
          height: heightRef.current?.value || null,
          depth: depthRef.current?.value || null,
        },
      },
    };
    let error;
    if (initialData) {
      const { error: updateError } = await supabase
        .from("products")
        .update(payload)
        .eq("id", initialData.id);
      error = updateError;
    } else {
      const { error: insertError } = await supabase
        .from("products")
        .insert(payload);
      error = insertError;
    }
    setLoading(false);
    if (error) {
      alert("Hata oluştu:" + error.message);
    } else {
      alert("Ürün başarıyla kaydedildi!");
      router.push("/admin/products");
      router.refresh();
    }
  }
  if (initialLoading) {
    return <div className="p-8 text-center animate-pulse">Yükleniyor...</div>;
  }
  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8 bg-background p-6 rounded-lg border border-border shadow-sm"
    >
      {" "}
      <div className="space-y-4">
        {" "}
        <Label>Ürün Görselleri (Sınırsız - Otomatik WebP Dönüşümü)</Label>{" "}
        <div className="border-2 border-dashed border-border rounded-lg p-8 flex flex-col items-center justify-center gap-4 transition-colors hover:border-border bg-muted">
          {" "}
          <div className="rounded-full bg-muted p-3 shadow-sm">
            {" "}
            <UploadCloud className="w-6 h-6 text-muted-foreground" />{" "}
          </div>{" "}
          <div className="text-center">
            {" "}
            <p className="text-sm font-medium">
              Yeni görseller ekleyin veya sürükleyip bırakın
            </p>{" "}
            <p className="text-xs text-muted-foreground mt-1">
              PNG, JPG formatları yüksek performans için otomatik WebP'ye
              dönüştürülecektir.
            </p>{" "}
          </div>{" "}
          <Input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            ref={fileInputRef}
            onChange={handleImageChange}
          />{" "}
          <Button
            type="button"
            variant="secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            {" "}
            Fotoğraf Seç{" "}
          </Button>{" "}
        </div>{" "}
        {/* Preview grid */}{" "}
        {(existingImages.length > 0 || images.length > 0) && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-4">
            {" "}
            {existingImages.map((img, index) => (
              <div
                key={`existing-${index}`}
                className="relative group aspect-square rounded-lg overflow-hidden border border-border shadow-sm"
              >
                {" "}
                <Image
                  src={img}
                  alt="Preview"
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-cover"
                />{" "}
                <button
                  type="button"
                  onClick={() => removeExistingImage(index)}
                  className="absolute top-1 right-1 bg-background/60 text-destructive-foreground p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive"
                >
                  {" "}
                  <X className="w-4 h-4" />{" "}
                </button>{" "}
                <div className="absolute bottom-1 left-1 bg-primary/90 text-primary-foreground text-[10px] px-1.5 py-0.5 rounded shadow-sm">
                  {" "}
                  Mevcut{" "}
                </div>{" "}
              </div>
            ))}{" "}
            {images.map((img, index) => (
              <div
                key={`new-${index}`}
                className="relative group aspect-square rounded-lg overflow-hidden border border-border shadow-sm"
              >
                {" "}
                <Image
                  src={img.preview}
                  alt="Preview"
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  className="object-cover"
                />{" "}
                <button
                  type="button"
                  onClick={() => removeNewImage(index)}
                  className="absolute top-1 right-1 bg-background/60 text-destructive-foreground p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive"
                >
                  {" "}
                  <X className="w-4 h-4" />{" "}
                </button>{" "}
                <div className="absolute bottom-1 left-1 bg-success/90 text-success-foreground text-[10px] px-1.5 py-0.5 rounded shadow-sm">
                  {" "}
                  Yeni ({(img.file.size / 1024).toFixed(0)} KB){" "}
                </div>{" "}
              </div>
            ))}{" "}
          </div>
        )}{" "}
      </div>{" "}
      <div className="space-y-6 pt-6 border-t border-border">
        {" "}
        <div className="grid md:grid-cols-2 gap-6">
          {" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="name">Ürün Adı</Label>{" "}
            <Input
              id="name"
              name="name"
              ref={nameRef}
              defaultValue={initialData?.name}
              onChange={(e) => setLiveName(e.target.value)}
              required
              placeholder="Örn: Kristal Modern Avize"
            />{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="category_id">Kategori</Label>{" "}
            <select
              id="category_id"
              name="category_id"
              ref={categoryRef}
              required
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {" "}
              <option value="">Kategori Seçin</option>{" "}
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}{" "}
            </select>{" "}
          </div>{" "}
        </div>{" "}
        {/* Varyasyon Seçenekleri */}
        <div className="space-y-3">
          <Label>Varyasyonlar (Örn: Siyah 3'lü, Gold 40cm vb.)</Label>
          <div className="flex items-center gap-2 max-w-sm">
            <Input
              value={newVariation}
              onChange={(e) => setNewVariation(e.target.value)}
              placeholder="Yeni varyasyon adı..."
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddVariation();
                }
              }}
            />
            <Button type="button" onClick={handleAddVariation} size="icon" variant="secondary" className="shrink-0">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {selectedVariations.map((variation) => (
              <div
                key={variation}
                className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-full text-sm font-medium"
              >
                {variation}
                <button
                  type="button"
                  onClick={() => removeVariation(variation)}
                  className="hover:bg-primary/20 p-0.5 rounded-full text-primary"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {selectedVariations.length === 0 && (
              <span className="text-sm text-muted-foreground italic">Henüz varyasyon eklenmedi.</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Müşterileriniz ürün detay sayfasında bu varyasyonları seçebilecektir. (Enter'a basarak ekleyebilirsiniz)
          </p>
          {selectedVariations.length > 0 &&
            (existingImages.length > 0 || images.length > 0) && (
              <div className="mt-4 p-4 bg-muted rounded-lg border border-border space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-foreground">
                    Varyasyon ve Görsel Eşleştirme
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Müşteri bir varyasyona tıkladığında galerinin otomatik olarak
                    hangi görsele kayacağını seçin.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedVariations.map((variationId) => (
                    <div
                      key={variationId}
                      className="flex items-center justify-between p-3 bg-background rounded-md border border-border shadow-sm"
                    >
                      <span className="text-sm font-medium">
                        {variationId}
                      </span>
                      <select
                        value={variationMapping[variationId] || ""}
                        onChange={(e) =>
                          setVariationMapping((prev) => ({
                            ...prev,
                            [variationId]: e.target.value,
                          }))
                        }
                        className="text-sm border border-border rounded-md bg-muted px-2 py-1.5 w-[140px] focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">Görsel Seçin</option>
                        {existingImages.map((img, idx) => (
                          <option key={`ext-${idx}`} value={img}>
                            Mevcut Görsel {idx + 1}
                          </option>
                        ))}
                        {images.map((img, idx) => (
                          <option key={`new-${idx}`} value={img.preview}>
                            Yeni Görsel {idx + 1}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>
        <div className="space-y-2">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <Label htmlFor="description">
              Ürün Açıklaması (SEO Uyumlu HTML)
            </Label>{" "}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={generateAIDescription}
              disabled={generatingDesc}
              className="gap-2 text-primary border-primary/30 hover:bg-primary/10"
            >
              {" "}
              <Sparkles className="w-4 h-4" />{" "}
              {generatingDesc ? "Yazılıyor..." : "✨ AI ile Üret"}{" "}
            </Button>{" "}
          </div>{" "}
          <Textarea
            id="description"
            name="description"
            ref={descRef}
            defaultValue={initialData?.description}
            onChange={(e) => setLiveDesc(e.target.value)}
            required
            placeholder="Ürün özelliklerini detaylıca yazın veya AI ile oluşturun..."
            className="min-h-[160px] font-mono text-sm"
          />{" "}
        </div>{" "}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <Label htmlFor="price">Normal Fiyat (₺)</Label>
            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              defaultValue={initialData?.price}
              required
              placeholder="3500.00"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="discounted_price">İndirimli Fiyat (₺) (Opsiyonel)</Label>
            <Input
              id="discounted_price"
              name="discounted_price"
              type="number"
              step="0.01"
              defaultValue={initialData?.discounted_price}
              placeholder="3000.00"
            />
          </div>
          <div className="space-y-2">
            {" "}
            <Label htmlFor="stock">Stok Adedi</Label>{" "}
            <Input
              id="stock"
              name="stock"
              type="number"
              defaultValue={initialData?.stock}
              required
              placeholder="10"
            />{" "}
          </div>{" "}
          <div className="space-y-2">
            {" "}
            <Label htmlFor="sku">Stok Kodu (SKU)</Label>{" "}
            <Input
              id="sku"
              name="sku"
              defaultValue={initialData?.sku}
              required
              placeholder="Örn: YCL-AVZ-001"
            />{" "}
          </div>{" "}
        </div>{" "}
        <div className="pt-6 border-t border-border">
          {" "}
          <h3 className="text-lg font-semibold mb-4 text-foreground">
            Ürün Ölçüleri (Santimetre)
          </h3>{" "}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-muted p-4 rounded-lg border border-border">
            {" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="width">En / Genişlik (cm)</Label>{" "}
              <Input
                id="width"
                name="width"
                ref={widthRef}
                defaultValue={initialData?.features?.dimensions?.width || ""}
                type="number"
                placeholder="Örn: 500"
                className="bg-background"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="height">Boy / Yükseklik (cm)</Label>{" "}
              <Input
                id="height"
                name="height"
                ref={heightRef}
                defaultValue={initialData?.features?.dimensions?.height || ""}
                type="number"
                placeholder="Örn: 1200"
                className="bg-background"
              />{" "}
            </div>{" "}
            <div className="space-y-2">
              {" "}
              <Label htmlFor="depth">Derinlik (cm)</Label>{" "}
              <Input
                id="depth"
                name="depth"
                ref={depthRef}
                defaultValue={initialData?.features?.dimensions?.depth || ""}
                type="number"
                placeholder="Örn: 200"
                className="bg-background"
              />{" "}
            </div>{" "}
          </div>{" "}
          <p className="text-xs text-muted-foreground mt-3">
            {" "}
            Ölçüler, ürün detay sayfasında şık bir teknik şema ile müşterilere
            gösterilecektir.{" "}
          </p>{" "}
        </div>{" "}

        {/* Canlı SEO Analizi */}
        <div className="pt-6 border-t border-border">
          <SeoAnalyzerPanel
            title={liveName}
            metaDescription={liveDesc}
            content={liveDesc}
            slug={initialData?.slug}
            canonicalPath={
              initialData?.slug
                ? `/kategori/${
                    categories.find((c) => c.id === selectedCategoryId)?.slug ||
                    "kategorisiz"
                  }/${initialData.slug}`
                : undefined
            }
            images={[
              ...existingImages.map((src) => ({ src, alt: liveName })),
              ...images.map((img) => ({ src: img.preview, alt: liveName })),
            ]}
            contentType="product"
          />
        </div>
      </div>{" "}
      <div className="pt-6">
        {" "}
        <Button
          type="submit"
          disabled={loading}
          className="w-full h-12 text-lg shadow-md hover:shadow-lg transition-shadow"
        >
          {" "}
          {loading
            ? "Kaydediliyor..."
            : initialData
              ? "Değişiklikleri Kaydet"
              : "Ürünü Oluştur"}{" "}
        </Button>{" "}
      </div>{" "}
    </form>
  );
}
