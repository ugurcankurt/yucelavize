import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const REF_CODE_REGEX = /^YA-[A-Z0-9]{4,8}$/;

function cleanString(value: unknown, maxLen: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLen);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const refCode = cleanString(body?.refCode, 12)?.toUpperCase();
    if (!refCode || !REF_CODE_REGEX.test(refCode)) {
      return NextResponse.json({ error: "Invalid refCode" }, { status: 400 });
    }

    const gclid = cleanString(body?.gclid, 256);
    const gbraid = cleanString(body?.gbraid, 256);
    const wbraid = cleanString(body?.wbraid, 256);
    const fbclid = cleanString(body?.fbclid, 256);
    const utmSource = cleanString(body?.utmSource, 128);
    const utmMedium = cleanString(body?.utmMedium, 128);
    const utmCampaign = cleanString(body?.utmCampaign, 256);
    const landingUrl = cleanString(body?.landingUrl, 1024);

    if (!gclid && !gbraid && !wbraid && !fbclid && !utmSource) {
      return NextResponse.json(
        { error: "No attribution identifier provided" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase.from("ad_click_sessions").insert({
      ref_code: refCode,
      gclid,
      gbraid,
      wbraid,
      fbclid,
      utm_source: utmSource,
      utm_medium: utmMedium,
      utm_campaign: utmCampaign,
      landing_url: landingUrl,
    });

    // 23505 = unique_violation (already recorded for this ref_code)
    if (error && error.code !== "23505") {
      console.error("ad_click_sessions insert failed:", error);
      return NextResponse.json({ error: "Failed to persist session" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, refCode });
  } catch (err) {
    console.error("Attribution API error:", err);
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
