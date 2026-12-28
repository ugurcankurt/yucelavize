"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import {
  UploadCloud,
  X,
  Sparkles,
  Plus,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";
import Image from "next/image";
import { convertToWebP } from "@/lib/utils/image";
import { SeoAnalyzerPanel } from "@/components/admin/seo-analyzer-panel";
import { revalidateProductStorefront } from "@/app/actions/admin";

type GalleryImageItem =
  | { id: string; kind: "existing"; url: string }
  | { id: string; kind: "new"; file: File; preview: string };

function getGalleryItemSrc(item: GalleryImageItem): string {
  return item.kind === "existing" ? item.url : item.preview;
}

export function ProductForm({ initialData = null }: { initialData?: any }) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [galleryItems, setGalleryItems] = useState<GalleryImageItem[]>(() =>
    (initialData?.images || []).map((url: string, idx: number) => ({
      id: `existing-${idx}-${url}`,
      kind: "existing" as const,
      url,
    })),
  );
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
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
  const boxWidthRef = useRef<HTMLInputElement>(null);
  const boxHeightRef = useRef<HTMLInputElement>(null);
  const boxLengthRef = useRef<HTMLInputElement>(null);
  const weightKgRef = useRef<HTMLInputElement>(null);
  const hsCodeRef = useRef<HTMLInputElement>(null);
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
  const processImageFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (files.length === 0) return;

    setLoading(true);
    const newItems: GalleryImageItem[] = [];
    for (const file of files) {
      try {
        const webpFile = await convertToWebP(file, {
          maxWidth: 1200,
          maxHeight: 1200,
          quality: 0.8,
        });
        newItems.push({
          id: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          kind: "new",
          file: webpFile,
          preview: URL.createObjectURL(webpFile),
        });
      } catch (error) {
        console.error("WebP dönüşüm hatası:", error);
      }
    }
    setGalleryItems((prev) => [...prev, ...newItems]);
    setLoading(false);
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processImageFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handleDropzoneDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (draggedIndex !== null) return;
    if (e.dataTransfer.types.includes("Files")) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
      setIsDraggingFiles(true);
    }
  };

  const handleDropzoneDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDraggingFiles(false);
    }
  };

  const handleDropzoneDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    setIsDraggingFiles(false);
    if (draggedIndex !== null) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      e.preventDefault();
      await processImageFiles(e.dataTransfer.files);
    }
  };

  const removeGalleryImage = (index: number) => {
    const target = galleryItems[index];
    if (!target) return;
    const removedSrc = getGalleryItemSrc(target);
    if (target.kind === "new") {
      URL.revokeObjectURL(target.preview);
    }
    setGalleryItems((prev) => prev.filter((_, i) => i !== index));
    setVariationMapping((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(next)) {
        if (next[key] === removedSrc) delete next[key];
      }
      return next;
    });
  };

  const reorderGalleryImage = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= galleryItems.length ||
      toIndex >= galleryItems.length
    ) {
      return;
    }
    setGalleryItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleCardDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
  };

  const handleCardDragEnter = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ) => {
    if (draggedIndex === null) return;
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleCardDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    index: number,
  ) => {
    if (draggedIndex === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleCardDrop = (
    e: React.DragEvent<HTMLDivElement>,
    toIndex: number,
  ) => {
    e.preventDefault();
    const fromIndex =
      draggedIndex !== null
        ? draggedIndex
        : Number.parseInt(e.dataTransfer.getData("text/plain"), 10);
    if (!Number.isNaN(fromIndex)) {
      reorderGalleryImage(fromIndex, toIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleCardDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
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

    // 1. Upload new images in-place to preserve exact gallery order
    const allImages: string[] = [];
    const previewToFinalUrlMap: Record<string, string> = {};
    for (const item of galleryItems) {
      if (item.kind === "existing") {
        allImages.push(item.url);
      } else {
        const fileName = `${slug}-${Date.now()}-${Math.random().toString(36).substring(7)}.webp`;
        const { data, error: uploadError } = await supabase.storage
          .from("product-images")
          .upload(fileName, item.file, { cacheControl: "3600", upsert: false });
        if (uploadError) {
          console.error("Görsel yüklenemedi:", uploadError);
          continue;
        }
        if (data) {
          const { data: publicUrlData } = supabase.storage
            .from("product-images")
            .getPublicUrl(data.path);
          allImages.push(publicUrlData.publicUrl);
          previewToFinalUrlMap[item.preview] = publicUrlData.publicUrl;
        }
      }
    }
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
        shipping: {
          boxWidth: boxWidthRef.current?.value
            ? Number(boxWidthRef.current.value)
            : null,
          boxHeight: boxHeightRef.current?.value
            ? Number(boxHeightRef.current.value)
            : null,
          boxLength: boxLengthRef.current?.value
            ? Number(boxLengthRef.current.value)
            : null,
          weightKg: weightKgRef.current?.value
            ? Number(weightKgRef.current.value)
            : null,
          hsCode: hsCodeRef.current?.value?.trim() || "940511",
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
    if (error) {
      setLoading(false);
      alert("Hata oluştu:" + error.message);
    } else {
      const selectedCategorySlug = categories.find(
        (c) => c.id === payload.category_id,
      )?.slug;
      try {
        await revalidateProductStorefront(payload.slug, selectedCategorySlug);
      } catch (revalidateErr) {
        console.error("Storefront revalidation failed:", revalidateErr);
      }
      setLoading(false);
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
        <div
          onDragOver={handleDropzoneDragOver}
          onDragLeave={handleDropzoneDragLeave}
          onDrop={handleDropzoneDrop}
          className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center gap-4 transition-colors bg-muted ${
            isDraggingFiles
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50"
          }`}
        >
          {" "}
          <div className="rounded-full bg-background p-3 shadow-sm">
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
        {/* Sortable preview grid */}{" "}
        {galleryItems.length > 0 && (
          <div className="space-y-3 mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <GripVertical className="w-3.5 h-3.5 text-primary" />
                Fotoğrafları sürükleyip bırakarak veya ok butonlarıyla
                sıralayabilirsiniz.
              </span>
              <span>1. fotoğraf kapak görseli olarak kullanılır.</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {galleryItems.map((item, index) => {
                const src = getGalleryItemSrc(item);
                const isCover = index === 0;
                const isDragging = draggedIndex === index;
                const isDropTarget =
                  dragOverIndex === index &&
                  draggedIndex !== null &&
                  draggedIndex !== index;

                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={(e) => handleCardDragStart(e, index)}
                    onDragEnter={(e) => handleCardDragEnter(e, index)}
                    onDragOver={(e) => handleCardDragOver(e, index)}
                    onDrop={(e) => handleCardDrop(e, index)}
                    onDragEnd={handleCardDragEnd}
                    className={`relative group aspect-square rounded-lg overflow-hidden border shadow-sm cursor-grab active:cursor-grabbing select-none transition-all ${
                      isDropTarget
                        ? "border-primary ring-2 ring-primary ring-offset-2 scale-[1.02]"
                        : isCover
                          ? "border-primary ring-1 ring-primary/30"
                          : "border-border hover:border-primary/50"
                    } ${isDragging ? "opacity-40 scale-95" : "opacity-100"}`}
                  >
                    <Image
                      src={src}
                      alt={`Ürün görseli ${index + 1}`}
                      fill
                      sizes="(max-width: 768px) 50vw, 20vw"
                      className="object-cover pointer-events-none select-none"
                      draggable={false}
                    />

                    {/* Top-left order / cover badge */}
                    <div
                      className={`absolute top-1.5 left-1.5 inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm ${
                        isCover
                          ? "bg-primary text-primary-foreground"
                          : "bg-background/90 text-foreground border border-border/70 backdrop-blur-xs"
                      }`}
                    >
                      {isCover ? (
                        <>
                          <Star className="w-3 h-3 fill-current" />
                          <span>1 · Kapak</span>
                        </>
                      ) : (
                        <>
                          <GripVertical className="w-3 h-3 text-muted-foreground" />
                          <span>{index + 1}</span>
                        </>
                      )}
                    </div>

                    {/* Top-right remove button */}
                    <button
                      type="button"
                      draggable={false}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeGalleryImage(index);
                      }}
                      title="Görseli kaldır"
                      aria-label={`Görsel ${index + 1} kaldır`}
                      className="absolute top-1.5 right-1.5 bg-background/85 text-foreground p-1 rounded-full shadow-sm transition-colors hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    {/* Bottom status & reorder bar */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent pt-6 pb-1.5 px-1.5 flex items-center justify-between gap-1">
                      <span
                        className={`text-[10px] font-medium px-1.5 py-0.5 rounded shadow-sm truncate ${
                          item.kind === "existing"
                            ? "bg-black/55 text-white"
                            : "bg-emerald-600/90 text-white"
                        }`}
                      >
                        {item.kind === "existing"
                          ? "Mevcut"
                          : `Yeni (${(item.file.size / 1024).toFixed(0)} KB)`}
                      </span>

                      <div className="flex items-center gap-0.5 shrink-0">
                        {!isCover && (
                          <button
                            type="button"
                            draggable={false}
                            onClick={(e) => {
                              e.stopPropagation();
                              reorderGalleryImage(index, 0);
                            }}
                            title="Kapak fotoğrafı yap"
                            aria-label="Kapak fotoğrafı yap"
                            className="p-1 rounded bg-background/90 text-foreground hover:bg-primary hover:text-primary-foreground transition-colors shadow-sm"
                          >
                            <Star className="w-3 h-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          draggable={false}
                          disabled={index === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderGalleryImage(index, index - 1);
                          }}
                          title="Sola taşı"
                          aria-label="Sola taşı"
                          className="p-1 rounded bg-background/90 text-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-35 disabled:pointer-events-none transition-colors shadow-sm"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          draggable={false}
                          disabled={index === galleryItems.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            reorderGalleryImage(index, index + 1);
                          }}
                          title="Sağa taşı"
                          aria-label="Sağa taşı"
                          className="p-1 rounded bg-background/90 text-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-35 disabled:pointer-events-none transition-colors shadow-sm"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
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
          {selectedVariations.length > 0 && galleryItems.length > 0 && (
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
                        className="text-sm border border-border rounded-md bg-muted px-2 py-1.5 w-[160px] focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="">Görsel Seçin</option>
                        {galleryItems.map((item, idx) => (
                          <option key={item.id} value={getGalleryItemSrc(item)}>
                            Görsel {idx + 1}
                            {idx === 0 ? " (Kapak)" : ""}
                            {item.kind === "new" ? " · Yeni" : ""}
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
              <Label htmlFor="depth">Uzunluk (cm)</Label>{" "}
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

        <div className="pt-6 border-t border-border">
          <h3 className="text-lg font-semibold mb-1 text-foreground">
            Yurt Dışı Kargo / Koli Bilgileri (ShipEntegra — Opsiyonel)
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            Avrupa ve yurt dışı siparişlerde canlı kargo hesaplaması (desi) ve gümrük beyanı (GTİP) için ambalajlı koli ölçülerini girebilirsiniz. Boş bırakılırsa ürün ölçülerinden otomatik tahmini koli hesaplanır.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 bg-muted p-4 rounded-lg border border-border">
            <div className="space-y-2">
              <Label htmlFor="boxWidth" className="text-xs">Koli En (cm)</Label>
              <Input
                id="boxWidth"
                name="boxWidth"
                ref={boxWidthRef}
                defaultValue={initialData?.features?.shipping?.boxWidth || ""}
                type="number"
                min={1}
                max={300}
                placeholder="Örn: 50"
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="boxHeight" className="text-xs">Koli Boy (cm)</Label>
              <Input
                id="boxHeight"
                name="boxHeight"
                ref={boxHeightRef}
                defaultValue={initialData?.features?.shipping?.boxHeight || ""}
                type="number"
                min={1}
                max={300}
                placeholder="Örn: 22"
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="boxLength" className="text-xs">Koli Uzunluk (cm)</Label>
              <Input
                id="boxLength"
                name="boxLength"
                ref={boxLengthRef}
                defaultValue={initialData?.features?.shipping?.boxLength || ""}
                type="number"
                min={1}
                max={300}
                placeholder="Örn: 50"
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="weightKg" className="text-xs">Brüt Ağırlık (kg)</Label>
              <Input
                id="weightKg"
                name="weightKg"
                ref={weightKgRef}
                defaultValue={initialData?.features?.shipping?.weightKg || ""}
                type="number"
                step="0.1"
                min={0.1}
                max={1000}
                placeholder="Örn: 4.5"
                className="bg-background"
              />
            </div>
            <div className="space-y-2 col-span-2 md:col-span-1">
              <Label htmlFor="hsCode" className="text-xs">GTİP / HS Kodu</Label>
              <Input
                id="hsCode"
                name="hsCode"
                ref={hsCodeRef}
                defaultValue={initialData?.features?.shipping?.hsCode || "940511"}
                placeholder="940511"
                className="bg-background font-mono text-xs"
              />
            </div>
          </div>
        </div>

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
            images={galleryItems.map((item) => ({
              src: getGalleryItemSrc(item),
              alt: liveName,
            }))}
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
