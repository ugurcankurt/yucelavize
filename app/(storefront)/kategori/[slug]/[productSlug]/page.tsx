import { Suspense } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { publicSupabase } from "@/lib/services/public-data";
import { ChevronRight, Home, Star } from "lucide-react";
import { ProductGallery } from "./product-gallery";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ProductDimensions } from "@/components/storefront/product-dimensions";
import { ProductActionSection } from "@/components/storefront/product-action-section";
import { ProductCard } from "@/components/storefront/product-card";
import { ProductReviews } from "@/components/storefront/product-reviews";
import { ProductDescription } from "@/components/storefront/product-description";
import { ProductSpecsAndTrust } from "@/components/storefront/product-specs-and-trust";
import { ProductQuestionBox } from "@/components/storefront/product-question-box";
import { ProductShareButton } from "@/components/storefront/product-share-button";
import { RecentlyViewedSection } from "@/components/storefront/recently-viewed-section";
import { PixelViewContent } from "@/components/storefront/pixel-view-content";
import { BreadcrumbJsonLd } from "@/components/seo/breadcrumb-jsonld";
import {
  buildImageObject,
  getPageSeoImageUrl,
  getProductSeoImage,
} from "@/lib/seo-images";

export const revalidate = 3600; // ISR cache for 1 hour

export async function generateStaticParams() {
  const { data: products } = await publicSupabase
    .from("products")
    .select("slug, category:categories(slug)");
  
  if (!products) return [];
  return products.map((product) => {
    const categorySlug = product.category
      ? Array.isArray(product.category)
        ? product.category[0]?.slug
        : (product.category as any).slug
      : "kategorisiz";
    return { slug: categorySlug, productSlug: product.slug };
  });
}

function truncateAtWord(text: string, maxLength: number, suffix = ""): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const limit = Math.max(1, maxLength - suffix.length);
  const sliced = normalized.slice(0, limit);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > limit * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,;:\-–—]+$/, "").trim()}${suffix}`;
}

// Dynamic Metadata generation for SEO 2026 guidelines
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const supabase = publicSupabase;
  const { data: product } = await supabase
    .from("products")
    .select("name, slug, description, images, price, category:categories(name)")
    .eq("slug", resolvedParams.productSlug)
    .single();
  if (!product) {
    return { title: "Ürün Bulunamadı" };
  }
  const canonicalUrl = `https://www.yucelavize.com/kategori/${resolvedParams.slug}/${resolvedParams.productSlug}`;
  const catName = product.category
    ? Array.isArray(product.category)
      ? (product.category as any)[0]?.name
      : (product.category as any).name
    : undefined;
  const primaryImageSeo = product.images?.[0]
    ? getProductSeoImage(product, 0, { categoryName: catName })
    : null;
  const primaryImage =
    primaryImageSeo?.url ||
    getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp");
  const cleanDescription = (product.description || "")
    .replace(/<[^>]*>?/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
  const metaDescription = cleanDescription
    ? truncateAtWord(cleanDescription, 155, "...")
    : `${product.name} ücretsiz kargo ile Yücel Avize'de.`;
  const shortName = truncateAtWord(product.name, 46);
  const seoTitle = `${shortName} | Yücel Avize`;

  return {
    title: seoTitle,
    description: metaDescription,
    openGraph: {
      title: seoTitle,
      description: metaDescription,
      url: canonicalUrl,
      images: [
        {
          url: primaryImage,
          width: 1200,
          height: 1200,
          alt: primaryImageSeo?.alt || `${product.name} — Yücel Avize`,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: metaDescription,
      images: [primaryImage],
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}
export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string; productSlug: string }>;
}) {
  const resolvedParams = await params;
  const supabase = publicSupabase;
  const { data: product, error } = await supabase
    .from("products")
    .select("*, category:categories(name, slug), features")
    .eq("slug", resolvedParams.productSlug)
    .single();
  if (error || !product) {
    notFound();
  }

  // Fetch Reviews
  const { data: reviews } = await supabase
    .from("reviews")
    .select("*")
    .eq("product_id", product.id)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  const safeReviews = reviews || [];

  const userIds = [...new Set(safeReviews.map(r => r.user_id).filter(Boolean))];
  let profilesMap: Record<string, string | null> = {};
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, avatar_url")
      .in("id", userIds);
      
    if (profiles) {
      profilesMap = profiles.reduce((acc, p) => {
        acc[p.id] = p.avatar_url;
        return acc;
      }, {} as Record<string, string | null>);
    }
  }

  const enrichedReviews = safeReviews.map(r => ({
    ...r,
    user_avatar: profilesMap[r.user_id] || null
  }));

  // Fetch related products
  const { data: relatedProducts } = await supabase
    .from("products")
    .select("*, category:categories(name, slug), features, reviews(rating, status)")
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .limit(4);

  // Fetch active campaign
  const { data: activeCampaign } = await supabase
    .from("campaigns")
    .select("*")
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  // Fetch collection related products
  const { data: collectionProductsRel } = await supabase
    .from("collection_products")
    .select("collection_id")
    .eq("product_id", product.id)
    .limit(1)
    .maybeSingle();

  let collectionRelatedProducts: any[] = [];
  let collectionName = "";

  if (collectionProductsRel) {
    const { data: col } = await supabase
      .from("collections")
      .select("name")
      .eq("id", collectionProductsRel.collection_id)
      .single();
    if (col) collectionName = col.name;

    const { data: cpData } = await supabase
      .from("collection_products")
      .select(`
        product:products (
          id,
          name,
          slug,
          price,
          discounted_price,
          images,
          is_featured,
          category:categories(name, slug)
        )
      `)
      .eq("collection_id", collectionProductsRel.collection_id)
      .neq("product_id", product.id)
      .limit(4);
      
    if (cpData) {
      collectionRelatedProducts = cpData.map(cp => cp.product).filter(Boolean);
    }
  }

  const hasProductDiscount = product.discounted_price && product.discounted_price < product.price;
  let finalPrice = product.price;
  let hasDiscount = false;
  let discountBadge = "";

  if (hasProductDiscount) {
    finalPrice = product.discounted_price;
    hasDiscount = true;
    const percentage = Math.round(((product.price - product.discounted_price) / product.price) * 100);
    discountBadge = `%${percentage} İndirim`;
  } else if (activeCampaign) {
    hasDiscount = true;
    if (activeCampaign.discount_type === "percentage") {
      finalPrice = product.price - (product.price * activeCampaign.discount_amount) / 100;
      discountBadge = `%${activeCampaign.discount_amount} İndirim`;
    } else {
      finalPrice = Math.max(0, product.price - activeCampaign.discount_amount);
      discountBadge = `₺${activeCampaign.discount_amount} İndirim`;
    }
  }
  // Schema.org Product JSON-LD for Google SEO (2026 Merchant specs supported)
  const reviewCount = safeReviews.length;
  let aggregateRating = null;
  let jsonLdReviews = undefined;

  if (reviewCount > 0) {
    const sum = safeReviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = (sum / reviewCount).toFixed(1);
    
    aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avg,
      reviewCount: reviewCount
    };

    jsonLdReviews = safeReviews.map(r => ({
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: "5"
      },
      author: {
        "@type": "Person",
        name: r.user_name
      },
      reviewBody: r.comment,
      datePublished: new Date(r.created_at).toISOString().split('T')[0]
    }));
  }

  const validUntil = new Date();
  validUntil.setFullYear(validUntil.getFullYear() + 1); // Valid for 1 year from now

  const plainProductDescription = (product.description || "")
    .replace(/<[^>]*>?/gm, " ")
    .replace(/\s+/g, " ")
    .trim();

  const categoryName = product.category
    ? Array.isArray(product.category)
      ? product.category[0]?.name
      : product.category.name
    : "Aydınlatma";
  const categorySlug = Array.isArray(product.category) ? product.category[0]?.slug : product.category?.slug;
  const variationMap =
    (product.features?.variationMapping || product.features?.colorMapping || {}) as Record<string, string>;
  const imageUrlToVariation = new Map<string, string>();
  for (const [variation, mappedUrl] of Object.entries(variationMap)) {
    if (mappedUrl) imageUrlToVariation.set(mappedUrl, variation);
  }
  const schemaImages = Array.isArray(product.images) && product.images.length > 0
    ? product.images.map((imgUrl: string, idx: number) => {
        const seoImg = getProductSeoImage(product, idx, {
          categoryName,
          variationName: imageUrlToVariation.get(imgUrl),
        });
        return buildImageObject({
          url: seoImg.url,
          name: seoImg.alt,
          caption: seoImg.alt,
          representativeOfPage: idx === 0,
        });
      })
    : [getPageSeoImageUrl("yucel-avize-istanbul-sefakoy-showroom.webp")];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: schemaImages,
    description: plainProductDescription || `${product.name} - Yücel Avize`,
    sku: product.sku,
    brand: { "@type": "Brand", name: "Yücel Avize" },
    offers: {
      "@type": "Offer",
      url: `https://www.yucelavize.com/kategori/${resolvedParams.slug}/${product.slug}`,
      priceCurrency: "TRY",
      price: finalPrice,
      priceValidUntil: validUntil.toISOString().split('T')[0],
      validFrom: new Date().toISOString().split('T')[0],
      itemCondition: "https://schema.org/NewCondition",
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Yücel Avize"
      },
      shippingDetails: [
        {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: 0,
            currency: "TRY"
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "TR"
          },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: {
              "@type": "QuantitativeValue",
              minValue: 0,
              maxValue: 2,
              unitCode: "d"
            },
            transitTime: {
              "@type": "QuantitativeValue",
              minValue: 1,
              maxValue: 4,
              unitCode: "d"
            }
          }
        },
        {
          "@type": "OfferShippingDetails",
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: ["GB", "DE", "NL", "FR", "BE", "AT", "CH"]
          },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: {
              "@type": "QuantitativeValue",
              minValue: 1,
              maxValue: 3,
              unitCode: "d"
            },
            transitTime: {
              "@type": "QuantitativeValue",
              minValue: 2,
              maxValue: 10,
              unitCode: "d"
            }
          }
        }
      ]
    },
    ...(aggregateRating ? { aggregateRating } : {}),
    ...(jsonLdReviews ? { review: jsonLdReviews } : {})
  };
  const images: string[] = product.images && product.images.length > 0 ? product.images : ["https://images.unsplash.com/photo-1543198126-a8ad8e47fb22?q=80&w=2000&auto=format&fit=crop"];
  return (
    <>
      <PixelViewContent
        product={{
          id: product.id,
          sku: product.sku,
          name: product.name,
          price: finalPrice,
          category: categoryName,
        }}
      />
      <BreadcrumbJsonLd 
        items={[
          { name: "Ana Sayfa", url: "https://www.yucelavize.com" },
          { name: "Kategoriler", url: "https://www.yucelavize.com/kategori" },
          ...(categorySlug ? [{ name: categoryName, url: `https://www.yucelavize.com/kategori/${categorySlug}` }] : []),
          { name: product.name, url: `https://www.yucelavize.com/kategori/${resolvedParams.slug}/${product.slug}` }
        ]}
      />
      {" "}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />{" "}
      <div className="w-full pb-8 lg:pb-8">
        {/* Breadcrumb Navigation - Desktop Only */}
        <div className="container mx-auto px-4 mt-4 hidden lg:block">
          <nav className="flex items-center text-sm text-muted-foreground mb-4 overflow-x-auto whitespace-nowrap pb-2">
            {" "}
            <Link
              href="/"
              className="flex items-center hover:text-foreground transition-colors"
            >
              {" "}
              <Home className="w-4 h-4 mr-1" /> Ana Sayfa{" "}
            </Link>{" "}
            <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />{" "}
            <Link
              href="/kategori"
              className="hover:text-foreground transition-colors"
            >
              {" "}
              Kategoriler{" "}
            </Link>{" "}
            <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />{" "}
            {categorySlug && (
              <>
                <Link
                  href={`/kategori/${categorySlug}`}
                  className="hover:text-foreground transition-colors"
                >
                  {" "}
                  {categoryName}{" "}
                </Link>{" "}
                <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />{" "}
              </>
            )}
            <span className="font-medium text-foreground truncate">
              {product.name}
            </span>{" "}
          </nav>
        </div>

        <div className="container mx-auto px-0 lg:px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-20">
            {/* Interactive Image Gallery */}
            <div id="product-gallery" className="w-full -mt-8 lg:mt-0 lg:sticky lg:top-24 h-max relative z-0">
              <Suspense
                fallback={
                  <div className="w-full aspect-square bg-muted/40 animate-pulse rounded-2xl" />
                }
              >
                <ProductGallery
                  images={images}
                  productName={product.name}
                  productSlug={product.slug}
                  categoryName={categoryName}
                  productId={product.id}
                  colorMapping={product.features?.variationMapping || product.features?.colorMapping}
                />
              </Suspense>
            </div>
            {/* Product Info */}
            <div className="flex flex-col px-4 lg:px-0 pt-6 lg:pt-2 animate-in fade-in duration-700">
              {" "}
              <div className="mb-6 flex gap-2">
                {" "}
                <Badge variant="secondary" className="font-medium">
                  {" "}
                  {categoryName}{" "}
                </Badge>{" "}
                {product.stock > 0 && product.stock <= 5 && (
                  <Badge
                    variant="destructive"
                    className="bg-destructive/10 text-destructive hover:bg-destructive/10"
                  >
                    {" "}
                    Son {product.stock} Ürün{" "}
                  </Badge>
                )}{" "}
                {product.stock === 0 && (
                  <Badge variant="outline" className="text-muted-foreground">
                    Tükendi
                  </Badge>
                )}
                {hasDiscount && (
                  <Badge variant="destructive" className="uppercase font-bold tracking-wider">
                    {discountBadge}
                  </Badge>
                )}
              </div>
              <div className="mb-8">
                {" "}
                <div className="flex items-start justify-between gap-4">
                  {" "}
                  <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4 leading-[1.1]">
                    {" "}
                    {product.name}{" "}
                  </h1>{" "}
                  <ProductShareButton
                    title={product.name}
                    url={`https://www.yucelavize.com/kategori/${resolvedParams.slug}/${product.slug}`}
                  />
                </div>{" "}
                <div className="flex flex-wrap items-baseline justify-between gap-4 mt-2">
                  <div className="flex items-baseline gap-4">
                    <p className="text-4xl font-bold text-foreground">
                      ₺{finalPrice.toLocaleString("tr-TR")}
                    </p>
                    {(hasDiscount || product.price > finalPrice) && (
                      <p className="text-lg text-muted-foreground line-through decoration-border dark:decoration-border">
                        ₺{product.price.toLocaleString("tr-TR")}
                      </p>
                    )}
                  </div>
                  {aggregateRating && (
                    <a
                      href="#reviews"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-primary transition-colors"
                    >
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span>{aggregateRating.ratingValue}</span>
                      <span className="text-muted-foreground font-normal">
                        ({aggregateRating.reviewCount} yorum)
                      </span>
                    </a>
                  )}
                </div>

              </div>{" "}
              <Suspense
                fallback={
                  <div className="h-32 w-full bg-muted/40 animate-pulse rounded-xl mb-6" />
                }
              >
                <ProductActionSection
                  product={{
                    id: product.id,
                    sku: product.sku,
                    name: product.name,
                    slug: product.slug,
                    price: finalPrice,
                    images: images,
                    stock: product.stock,
                  }}
                  variations={product.features?.variations || product.features?.colors}
                  variationMapping={product.features?.variationMapping || product.features?.colorMapping}
                />
              </Suspense>

              <ProductDescription content={product.description} />

              {/* Product Dimensions Visualizer */}{" "}
              <ProductDimensions
                width={product.features?.dimensions?.width}
                height={product.features?.dimensions?.height}
                depth={product.features?.dimensions?.depth}
              />{" "}

              <ProductSpecsAndTrust
                sku={product.sku}
                categoryName={categoryName}
                stock={product.stock}
                features={product.features}
              />

              <ProductQuestionBox
                productName={product.name}
                productUrl={`https://www.yucelavize.com/kategori/${resolvedParams.slug}/${product.slug}`}
                productSku={product.sku}
              />
            </div>
          </div>
        </div>

        {/* Müşteri Yorumları */}
        <div id="reviews" className="container mx-auto px-4 mt-8 scroll-mt-24">
          <Suspense
            fallback={
              <div className="h-48 w-full bg-muted/40 animate-pulse rounded-3xl mt-12 mb-12" />
            }
          >
            <ProductReviews
              productId={product.id}
              reviews={enrichedReviews}
            />
          </Suspense>
        </div>

        {/* Aynı Koleksiyondaki Diğer Ürünler */}
        {collectionRelatedProducts && collectionRelatedProducts.length > 0 && (
          <div className="container mx-auto px-4 mt-16 lg:mt-24 border-t border-border pt-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">
              {collectionName} Koleksiyonundan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {collectionRelatedProducts.map((cpProduct: any) => (
                <ProductCard
                  key={cpProduct.id}
                  product={cpProduct}
                  activeCampaign={activeCampaign}
                />
              ))}
            </div>
          </div>
        )}

        {/* Benzer Ürünler */}
        {relatedProducts && relatedProducts.length > 0 && (
          <div className="container mx-auto px-4 mt-16 lg:mt-24 border-t border-border pt-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">
              Benzer Ürünler
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  activeCampaign={activeCampaign}
                />
              ))}
            </div>
          </div>
        )}
        {/* Son İncelediğiniz Ürünler */}
        <RecentlyViewedSection
          currentProduct={{
            id: product.id,
            name: product.name,
            slug: product.slug,
            categorySlug: categorySlug || resolvedParams.slug,
            categoryName,
            price: finalPrice,
            image: images[0],
          }}
        />
      </div>
    </>
  );
}
