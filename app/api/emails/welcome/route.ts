import { NextResponse } from "next/server";
import { resend } from "@/lib/resend";
import { WelcomeEmail } from "@/components/emails/welcome-email";
import { createClient } from "@/lib/supabase/server";
import * as React from "react";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name } = await request.json().catch(() => ({}));
    const targetEmail = user.email;

    const { data, error } = await resend.emails.send({
      from: "Yücel Avize <siparis@yucelavize.com>",
      to: [targetEmail],
      subject: "Yücel Avize'ye Hoş Geldiniz!",
      react: WelcomeEmail({ customerName: name || targetEmail.split('@')[0] }) as React.ReactElement,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error }, { status: 400 });
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Error sending welcome email:", error);
    return NextResponse.json(
      { error: "Failed to send welcome email" },
      { status: 500 }
    );
  }
}
