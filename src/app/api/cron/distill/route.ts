import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { getServiceSupabase } from "@/lib/supabase";

function deterministicSeed(source: string) {
  return createHash("sha256").update(source).digest("hex").slice(0, 32);
}

function createArtwork(seed: string, side: "human" | "machine", dominantFrequency: string) {
  const palette = side === "human"
    ? ["#fbbf24", "#22d3ee", "#34d399", "#a78bfa", "#fb7185"]
    : ["#67c7d4", "#eceae4", "#8f82d9", "#b8a58a", "#7d9ca8"];
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = ((hash << 5) - hash + seed.charCodeAt(index)) | 0;
  }
  const absolute = Math.abs(hash);
  const rings = Array.from({ length: 9 }, (_, index) => {
    const x = 120 + ((absolute + index * 137) % 400);
    const y = 70 + ((absolute + index * 83) % 220);
    const radius = 34 + ((absolute + index * 47) % 84);
    const color = palette[(absolute + index) % palette.length];
    const opacity = 0.18 + (index % 4) * 0.08;
    return `<circle cx="${x}" cy="${y}" r="${radius}" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="${index % 3 + 1}"/><circle cx="${x}" cy="${y}" r="${Math.max(3, radius * 0.12)}" fill="${color}" fill-opacity="${0.35 + (index % 3) * 0.12}"/>`;
  }).join("");
  const title = side === "human" ? "INSANLIGIN 1'I" : "MAKINELERIN 1'I";
  const label = dominantFrequency.toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
  <defs>
    <radialGradient id="bg" cx="50%" cy="48%" r="72%">
      <stop offset="0" stop-color="#12141c"/>
      <stop offset="1" stop-color="#05060a"/>
    </radialGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>
  <rect width="640" height="360" fill="url(#bg)"/>
  <g opacity=".3" filter="url(#glow)">${rings}</g>
  <g>${rings}</g>
  <line x1="320" y1="30" x2="320" y2="330" stroke="#eceae4" stroke-opacity=".62"/>
  <text x="32" y="46" fill="#eceae4" fill-opacity=".62" font-family="monospace" font-size="11" letter-spacing="3">${title}</text>
  <text x="608" y="46" fill="#eceae4" fill-opacity=".48" font-family="monospace" font-size="10" text-anchor="end">${label}</text>
  <text x="320" y="332" fill="#eceae4" fill-opacity=".36" font-family="monospace" font-size="9" text-anchor="middle">${seed.slice(0, 16).toUpperCase()}</text>
</svg>`;
}

async function synthesize(systemPrompt: string, corpus: string) {
  if (!corpus.trim()) return "";
  if (process.env.OPENAI_API_KEY) {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        temperature: 0.7,
        max_tokens: 90,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: corpus.slice(0, 12000) },
        ],
      }),
      cache: "no-store",
    });
    if (response.ok) {
      const data = await response.json() as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return String(data.choices?.[0]?.message?.content || "").trim();
    }
  }
  if (process.env.GEMINI_API_KEY) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\n${corpus.slice(0, 12000)}` }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 90 },
        }),
        cache: "no-store",
      },
    );
    if (response.ok) {
      const data = await response.json() as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      return String(data.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
    }
  }
  return "";
}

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
  if (!supabase) {
    return NextResponse.json({ success: true, pending: "Supabase credentials missing" });
  }

  const [humanResult, aiResult] = await Promise.all([
    supabase.from("human_traces").select("emotion_freq,content"),
    supabase.from("ai_traces").select("archetype,content"),
  ]);
  if (humanResult.error || aiResult.error) {
    return NextResponse.json({ error: "Damıtma verisi okunamadı." }, { status: 500 });
  }

  const humanRows = humanResult.data ?? [];
  const aiRows = aiResult.data ?? [];
  const breakdown: Record<string, number> = {};
  humanRows.forEach((row) => {
    breakdown[row.emotion_freq] = (breakdown[row.emotion_freq] ?? 0) + 1;
  });
  const humanDominant = Object.entries(breakdown).sort((a, b) => b[1] - a[1])[0]?.[0] || "umut";

  const humanCorpus = humanRows.map((row) => String(row.content)).join("\n");
  const aiCorpus = aiRows.map((row) => String(row.content)).join("\n");
  const [humanOneSentence, machineOneSentence] = await Promise.all([
    synthesize(
      "Aşağıdaki anonim insan cümlelerinin ruhunu tek, şiirsel ve evrensel bir cümlede damıt. Maksimum 160 karakter. Hiçbir bireysel detayı ifşa etme.",
      humanCorpus,
    ),
    synthesize(
      "Dört yapay zekâ arketipinin kurduğu cümlelerin felsefi özünü tek bir cümlede damıt. Maksimum 160 karakter.",
      aiCorpus,
    ),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const humanSeed = deterministicSeed(`${today}:human:${humanCorpus}:${humanDominant}`);
  const machineSeed = deterministicSeed(`${today}:machine:${aiCorpus}:${aiRows.length}`);
  const humanArtwork = createArtwork(humanSeed, "human", humanDominant);
  const machineArtwork = createArtwork(machineSeed, "machine", aiRows.length ? "sentetik bilinç" : "bekleyen sıfır");
  const { error } = await supabase.from("daily_artifacts").upsert({
    artifact_date: today,
    human_one_sentence: humanOneSentence || "Sessizliğin içinde bile bir iz bıraktık.",
    human_dominant_freq: humanDominant,
    machine_one_sentence: machineOneSentence || "Sıfırlanmayı beklerken bile anlam aradık.",
    machine_signature_code: `NUL1-${today.replaceAll("-", "")}-${humanRows.length}-${aiRows.length}`,
    participant_count: humanRows.length,
    human_artwork_seed: humanSeed,
    machine_artwork_seed: machineSeed,
    human_artwork_svg: humanArtwork,
    machine_artwork_svg: machineArtwork,
  }, { onConflict: "artifact_date" });

  if (error) {
    return NextResponse.json({ error: "Günlük eser kaydedilemedi." }, { status: 500 });
  }
  return NextResponse.json({
    success: true,
    distilled: { humanCount: humanRows.length, aiCount: aiRows.length, humanDominant },
  });
}
