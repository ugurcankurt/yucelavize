import { buildImageObject } from "@/lib/seo-images";

interface CollectionJsonLdProps {
  name: string;
  description?: string;
  url: string;
  imageUrl?: string;
  imageAlt?: string;
  products: {
    name: string;
    url: string;
    imageUrl?: string;
  }[];
}

export function CollectionJsonLd({
  name,
  description,
  url,
  imageUrl,
  imageAlt,
  products,
}: CollectionJsonLdProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
    ...(imageUrl
      ? {
          image: buildImageObject({
            url: imageUrl,
            name: imageAlt || `${name} — Yücel Avize`,
            caption: description || imageAlt || name,
            representativeOfPage: true,
          }),
        }
      : {}),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: product.url,
        name: product.name,
        ...(product.imageUrl ? { image: product.imageUrl } : {}),
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
      }}
    />
  );
}
