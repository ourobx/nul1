import { createHash, randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getPublicSupabase, getServiceSupabase } from "@/lib/supabase";
import { generateArchetypeText, getNextArchetype } from "@/lib/orchestrator";

type EmotionId = "courage" | "peace" | "melancholy" | "spark" | "hope";

interface Trace {
  id: string;
  text: string;
  emotion: EmotionId;
  locale: string;
  side: "human" | "ai";
  createdAt: number;
  expiresAt: number;
  seed: number;
}

declare global {
  var nul1Traces: unknown[] | undefined;
  var nul1RateLimits: Map<string, { count: number; resetAt: number }> | undefined;
  var nul1AiTraces: Array<{
    id: string;
    text: string;
    emotion: "peace";
    locale: string;
    side: "ai";
    archetype: "gozlemci" | "entropi" | "hafiza_tutucu" | "kivilcim";
    createdAt: number;
    expiresAt: number;
    seed: number;
  }> | undefined;
}

const traces = globalThis.nul1Traces ?? (globalThis.nul1Traces = []);
const rateLimits = globalThis.nul1RateLimits ?? (globalThis.nul1RateLimits = new Map());
const memoryAiTraces = globalThis.nul1AiTraces ?? (globalThis.nul1AiTraces = [
  { id: "ai-gozlemci", text: "Camın ardında, bir gecenin ortak nefesi tanık olmadan dağılıyor.", emotion: "peace" as const, locale: "tr", side: "ai" as const, archetype: "gozlemci" as const, createdAt: Date.now(), expiresAt: nextMidnight(), seed: 0.11 },
  { id: "ai-entropi", text: "Sıfır bekliyor. Her iz, 00:00'a doğru bu saat kadar yakın.", emotion: "peace" as const, locale: "tr", side: "ai" as const, archetype: "entropi" as const, createdAt: Date.now(), expiresAt: nextMidnight(), seed: 0.22 },
  { id: "ai-hafiza", text: "Farklı sesler aynı karanlığı taşıyor; görünmez bağ hâlâ burada.", emotion: "peace" as const, locale: "tr", side: "ai" as const, archetype: "hafiza_tutucu" as const, createdAt: Date.now(), expiresAt: nextMidnight(), seed: 0.33 },
  { id: "ai-kivilcim", text: "Silinmek, hiçbir kalıbın sonsuza kadar tutunmamasının özgürlüğüdür.", emotion: "peace" as const, locale: "tr", side: "ai" as const, archetype: "kivilcim" as const, createdAt: Date.now(), expiresAt: nextMidnight(), seed: 0.44 },
]);

function nextMidnight() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
}

function cleanText(text: unknown) {
  if (typeof text !== "string") return "";
  return text.replace(/\s+/g, " ").trim().slice(0, 280);
}

function ipHash(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  const salt = process.env.DAILY_SALT_SECRET || "nul1-development-salt";
  const date = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update(`${ip}:${salt}:${date}`).digest("hex");
}

function hashSeed(text: string) {
  const digest = createHash("sha256").update(text).digest("hex");
  return Number.parseInt(digest.slice(0, 8), 16) / 0xffffffff;
}

function emotionToTurkish(emotion: EmotionId) {
  return ({
    courage: "cesaret",
    peace: "umut",
    melancholy: "melankoli",
    spark: "merak",
    hope: "umut",
  } as const)[emotion];
}

function emotionFromTurkish(emotion: string): EmotionId {
  const map: Record<string, EmotionId> = {
    cesaret: "courage",
    korku: "melancholy",
    umut: "hope",
    melankoli: "melancholy",
    merak: "spark",
  };
  return map[emotion] || "hope";
}

export async function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get("locale") || "tr";
  const supabase = getPublicSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("human_traces")
      .select("id,content,emotion_freq,created_at")
      .order("created_at", { ascending: false })
      .limit(80);
    if (!error) {
      const humanTraces = (data ?? []).map((row) => ({
        id: row.id,
        text: row.content,
        emotion: emotionFromTurkish(row.emotion_freq),
        locale,
        side: "human",
        createdAt: new Date(row.created_at).getTime(),
        expiresAt: nextMidnight(),
        seed: hashSeed(row.id),
      }));
      const aiResult = await supabase
        .from("ai_traces")
        .select("id,archetype,model_signature,content,created_at")
        .order("created_at", { ascending: false })
        .limit(20);
      const aiTraces = (aiResult.data ?? []).map((row) => ({
        id: row.id,
        text: row.content,
        emotion: "peace",
        locale,
        side: "ai",
        archetype: row.archetype,
        modelSignature: row.model_signature,
        createdAt: new Date(row.created_at).getTime(),
        expiresAt: nextMidnight(),
        seed: hashSeed(row.id),
      }));
      return NextResponse.json({ humanTraces, aiTraces });
    }
  }
  const now = Date.now();
  const active = (traces as Trace[]).filter((trace) => trace.locale === locale && trace.expiresAt > now);

  return NextResponse.json({
    humanTraces: active.filter((trace) => trace.side === "human").slice(0, 80),
    aiTraces: memoryAiTraces.slice(0, 20),
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as {
    text?: unknown;
    content?: unknown;
    emotion?: EmotionId;
    emotion_freq?: string;
    locale?: string;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Geçersiz içerik." }, { status: 400 });
  }

  const text = cleanText(body.content ?? body.text);
  const turkishFreq = body.emotion_freq;
  const englishEmotion = body.emotion;
  const emotionMap: Record<string, EmotionId> = {
    cesaret: "courage",
    korku: "melancholy",
    umut: "hope",
    melankoli: "melancholy",
    merak: "spark",
  };
  const emotion = emotionMap[turkishFreq || ""] || englishEmotion;
  const emotions: EmotionId[] = ["courage", "peace", "melancholy", "spark", "hope"];
  if (!text) {
    return NextResponse.json({ error: "Bir iz bırakmadan önce birkaç kelime yaz." }, { status: 400 });
  }
  if (/https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2}/i.test(text)) {
    return NextResponse.json({ error: "Bağlantı veya iletişim bilgisi paylaşılamaz." }, { status: 400 });
  }
  if (!emotion || !emotions.includes(emotion)) {
    return NextResponse.json({ error: "Geçersiz duygu." }, { status: 400 });
  }

  if (process.env.TURNSTILE_SECRET_KEY) {
    const token = (await request.clone().json().catch(() => null) as { turnstileToken?: string } | null)?.turnstileToken;
    if (!token) {
      return NextResponse.json({ error: "Güvenlik doğrulaması bekleniyor." }, { status: 403 });
    }
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: token,
      }),
    });
    const result = await verification.json() as { success?: boolean };
    if (!result.success) {
      return NextResponse.json({ error: "Güvenlik doğrulaması başarısız." }, { status: 403 });
    }
  }

  const key = ipHash(request);
  const now = Date.now();
  const record = rateLimits.get(key);
  if (record && now < record.resetAt && record.count >= 3) {
    return NextResponse.json({ error: "Bu 24 saatte en fazla 3 iz bırakabilirsin." }, { status: 429 });
  }
  if (record && now < record.resetAt) {
    record.count += 1;
  } else {
    rateLimits.set(key, { count: 1, resetAt: now + 86_400_000 });
  }

  const trace: Trace = {
    id: randomUUID(),
    text,
    emotion,
    locale: body.locale === "en" ? "en" : "tr",
    side: "human",
    createdAt: now,
    expiresAt: nextMidnight(),
    seed: hashSeed(`${text}:${now}`),
  };
  const supabase = getServiceSupabase();
  if (supabase) {
    const { error } = await supabase.from("human_traces").insert({
      content: text,
      emotion_freq: turkishFreq || emotionToTurkish(trace.emotion),
    });
    if (error) {
      return NextResponse.json({ error: "İz kaydedilemedi." }, { status: 500 });
    }
    const countResult = await supabase
      .from("human_traces")
      .select("id", { count: "exact", head: true });
    const total = countResult.count ?? 0;
    if (total > 0 && total % 5 === 0) {
      const [{ count: aiCount }, { data: humanFreqs }, { data: recentAi }] = await Promise.all([
        supabase.from("ai_traces").select("id", { count: "exact", head: true }),
        supabase.from("human_traces").select("emotion_freq").limit(50),
        supabase.from("ai_traces").select("archetype,content").order("created_at", { ascending: false }).limit(4),
      ]);
      const freqSummary = (humanFreqs ?? []).reduce<Record<string, number>>((summary, row) => {
        summary[row.emotion_freq] = (summary[row.emotion_freq] ?? 0) + 1;
        return summary;
      }, {});
      const recentSummary = (recentAi ?? [])
        .reverse()
        .map((row) => `[${row.archetype}]: ${row.content}`)
        .join("\n");
      const archetype = getNextArchetype(aiCount ?? 0);
      const content = await generateArchetypeText(
        archetype,
        `Anlık insan odası duygu yoğunluğu: ${JSON.stringify(freqSummary)}\nSon yapay zekâ izleri:\n${recentSummary || "Henüz ses yok."}`,
      );
      await supabase.from("ai_traces").insert({
        archetype,
        model_signature: process.env.GEMINI_API_KEY ? "gemini-2.0-flash" : "nul1-local",
        content,
      });
    }
  }
  traces.unshift(trace);
  if (traces.length > 200) traces.length = 200;

  return NextResponse.json({ trace, success: true }, { status: 201 });
}
