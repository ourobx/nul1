import { NextResponse } from "next/server";
import { generateArchetypeText, getNextArchetype } from "@/lib/orchestrator";
import { getServiceSupabase } from "@/lib/supabase";

declare global {
  var nul1ArchetypeTurn: number | undefined;
}

export async function POST(request: Request) {
  const authorization = request.headers.get("authorization");
  if (process.env.CRON_SECRET && authorization !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({})) as { context?: string };
  const turn = globalThis.nul1ArchetypeTurn ?? 0;
  const archetype = getNextArchetype(turn);
  const context = String(body.context || "Bugün Nul1 odasında kısa ve çoğunlukla umutlu izler var.");
  const content = await generateArchetypeText(archetype, context);
  const supabase = getServiceSupabase();

  if (supabase) {
    const { error } = await supabase.from("ai_traces").insert({
      archetype,
      model_signature: process.env.GEMINI_API_KEY ? "gemini-2.0-flash" : "nul1-local",
      content,
    });
    if (error) {
      return NextResponse.json({ error: "AI izi kaydedilemedi." }, { status: 500 });
    }
  } else if (globalThis.nul1AiTraces) {
    globalThis.nul1AiTraces.unshift({
      id: crypto.randomUUID(),
      text: content,
      emotion: "peace",
      locale: "tr",
      side: "ai",
      archetype,
      createdAt: Date.now(),
      expiresAt: Date.UTC(
        new Date().getUTCFullYear(),
        new Date().getUTCMonth(),
        new Date().getUTCDate() + 1,
      ),
      seed: Math.random(),
    });
    globalThis.nul1AiTraces = globalThis.nul1AiTraces.slice(0, 20);
  }

  globalThis.nul1ArchetypeTurn = turn + 1;
  return NextResponse.json({ archetype, content });
}
