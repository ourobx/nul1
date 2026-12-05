import { NextResponse } from "next/server";
import { getServiceSupabase } from "@/lib/supabase";

export async function GET(request: Request) {
  const authorized =
    request.headers.get("x-vercel-cron") === "1" ||
    request.headers.get("authorization") === `Bearer ${process.env.CRON_SECRET}`;
  if (!authorized) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const db = getServiceSupabase();
  if (!db) {
    return NextResponse.json({ purged_at: new Date().toISOString(), mode: "memory" });
  }

  const [humanDelete, aiDelete] = await Promise.all([
    db.from("human_traces").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
    db.from("ai_traces").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
  ]);

  if (humanDelete.error || aiDelete.error) {
    return NextResponse.json({ error: "İzler kalıcı olarak silinemedi." }, { status: 500 });
  }

  globalThis.nul1Traces = [];
  globalThis.nul1ArchetypeTurn = 0;
  return NextResponse.json({ purged_at: new Date().toISOString(), success: true });
}
