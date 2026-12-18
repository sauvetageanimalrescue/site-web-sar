import { NextRequest, NextResponse } from "next/server";
import { creerClientAdmin } from "@/lib/supabase/admin";

export async function POST(requete: NextRequest) {
  if (requete.headers.get("x-sar-presence") !== "1" || requete.headers.get("sec-fetch-site") === "cross-site") {
    return new Response(null, { status: 403 });
  }

  const temoin = requete.cookies.get("sar-presence")?.value;
  const session = temoin && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(temoin)
    ? temoin : crypto.randomUUID();
  const { data, error } = await creerClientAdmin().rpc("compter_presences", { p_session: session });
  if (error || !Number.isSafeInteger(data)) return new Response(null, { status: 503 });

  const reponse = NextResponse.json({ total: data }, { headers: { "Cache-Control": "no-store" } });
  reponse.cookies.set("sar-presence", session, {
    path: "/api/presence", maxAge: 60, httpOnly: true, sameSite: "strict",
    secure: requete.nextUrl.protocol === "https:",
  });
  return reponse;
}
