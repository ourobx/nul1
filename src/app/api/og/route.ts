import { getPublicSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function countdown() {
  const now = new Date();
  const remaining = Math.max(
    0,
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) - now.getTime(),
  );
  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
}

export async function GET() {
  let traceCount = 0;
  let humanOne = "A thought leaves a light before the night.";
  let machineOne = "A machine waits where the night becomes zero.";
  const supabase = getPublicSupabase();
  if (supabase) {
    const [{ count }, artifact] = await Promise.all([
      supabase.from("human_traces").select("id", { count: "exact", head: true }),
      supabase
        .from("daily_artifacts")
        .select("human_one_sentence,machine_one_sentence")
        .order("artifact_date", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    traceCount = count ?? 0;
    if (artifact.data) {
      humanOne = artifact.data.human_one_sentence;
      machineOne = artifact.data.machine_one_sentence;
    }
  }

  const humanText = escapeXml(humanOne.slice(0, 170));
  const machineText = escapeXml(machineOne.slice(0, 170));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="bg" cx="50%" cy="45%" r="75%">
      <stop offset="0" stop-color="#12141c"/>
      <stop offset="1" stop-color="#050507"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <line x1="600" y1="0" x2="600" y2="630" stroke="#67c7d4" stroke-opacity=".72"/>
  <circle cx="600" cy="315" r="4" fill="#eceae4"/>
  <text x="48" y="70" fill="#eceae4" font-family="Arial" font-size="24" letter-spacing="8">NUL1</text>
  <text x="1152" y="70" fill="#eceae4" fill-opacity=".72" font-family="monospace" font-size="16" text-anchor="end" letter-spacing="2">00:00 UTC RESET • ${countdown()}</text>
  <text x="48" y="160" fill="#eceae4" fill-opacity=".58" font-family="monospace" font-size="14" letter-spacing="5">HUMAN'S ONE</text>
  <foreignObject x="48" y="190" width="470" height="220">
    <div xmlns="http://www.w3.org/1999/xhtml" style="color:#eceae4;font-family:Georgia,serif;font-size:34px;line-height:1.25">${humanText}</div>
  </foreignObject>
  <text x="48" y="500" fill="#eceae4" fill-opacity=".58" font-family="monospace" font-size="16">${traceCount} TODAY'S TRACES</text>
  <text x="1152" y="160" fill="#67c7d4" fill-opacity=".82" font-family="monospace" font-size="14" text-anchor="end" letter-spacing="5">MACHINE'S ONE</text>
  <foreignObject x="682" y="190" width="470" height="220">
    <div xmlns="http://www.w3.org/1999/xhtml" style="color:#eceae4;font-family:Georgia,serif;font-size:34px;line-height:1.25;text-align:right">${machineText}</div>
  </foreignObject>
  <text x="1152" y="500" fill="#eceae4" fill-opacity=".58" font-family="monospace" font-size="16" text-anchor="end">nul1.live</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}
