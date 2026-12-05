import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";

function cronAuthorized(request: Request) {
  if (request.headers.get("x-vercel-cron") === "1") return true;
  const secret = process.env.CRON_SECRET;
  return Boolean(secret && request.headers.get("authorization") === `Bearer ${secret}`);
}

export async function GET(request: Request) {
  if (!cronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getServiceSupabase();
  if (supabase) {
    const [humanDelete, aiDelete] = await Promise.all([
      supabase.from("human_traces").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
      supabase.from("ai_traces").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
    ]);
    if (humanDelete.error || aiDelete.error) {
      return NextResponse.json({ error: "Gece yarısı sıfırlama tamamlanamadı." }, { status: 500 });
    }
  }

  globalThis.nul1Traces = [];
  globalThis.nul1ArchetypeTurn = 0;
  return NextResponse.json({ success: true, resetAt: new Date().toISOString() });
}
