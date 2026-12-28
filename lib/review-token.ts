import crypto from "crypto";

const BASE_URL = "https://www.yucelavize.com";
const DEFAULT_TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90 days

export interface ReviewTokenPayload {
  orderId: string;
  productId: string;
  email: string;
  exp: number;
}

function getSigningSecret(): string | null {
  const secret =
    process.env.REVIEW_TOKEN_SECRET ||
    process.env.RESEND_API_KEY ||
    process.env.SUPABASE_JWT_SECRET;
  return secret && secret.trim().length > 0 ? secret.trim() : null;
}

function signEncodedPayload(encodedPayload: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
}

/**
 * Creates a tamper-proof HMAC-SHA256 signed token that authorizes a verified
 * delivered order's buyer (registered or guest) to review a specific product.
 */
export function createReviewToken(params: {
  orderId: string;
  productId: string;
  email: string;
  ttlMs?: number;
}): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const orderId = params.orderId.trim();
  const productId = params.productId.trim();
  const email = params.email.trim().toLowerCase();
  if (!orderId || !productId || !email) return null;

  const payload: ReviewTokenPayload = {
    orderId,
    productId,
    email,
    exp: Date.now() + (params.ttlMs ?? DEFAULT_TTL_MS),
  };

  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signEncodedPayload(encoded, secret);
  return `${encoded}.${signature}`;
}

/**
 * Verifies a signed review token using constant-time comparison and checks
 * expiration. Returns the decoded payload or null if invalid/expired.
 */
export function verifyReviewToken(token: string): ReviewTokenPayload | null {
  const secret = getSigningSecret();
  if (!secret || !token || typeof token !== "string") return null;

  const parts = token.trim().split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = signEncodedPayload(encoded, secret);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<ReviewTokenPayload>;

    if (
      typeof parsed.orderId !== "string" ||
      typeof parsed.productId !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    if (parsed.exp < Date.now()) {
      return null;
    }

    return {
      orderId: parsed.orderId,
      productId: parsed.productId,
      email: parsed.email.toLowerCase(),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

/**
 * Builds a direct product review link with an optional signed reviewToken so
 * buyers land straight on the product page's #reviews form.
 */
export function buildProductReviewUrl(params: {
  categorySlug?: string | null;
  productSlug?: string | null;
  orderId: string;
  productId?: string | null;
  email?: string | null;
}): string | null {
  if (!params.productSlug) return null;

  const categorySlug = params.categorySlug || "kategorisiz";
  const basePath = `${BASE_URL}/kategori/${categorySlug}/${params.productSlug}`;

  if (params.productId && params.email) {
    const token = createReviewToken({
      orderId: params.orderId,
      productId: params.productId,
      email: params.email,
    });
    if (token) {
      return `${basePath}?reviewToken=${encodeURIComponent(token)}#reviews`;
    }
  }

  return `${basePath}#reviews`;
}
