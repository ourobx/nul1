import { ImageResponse } from "next/og";
import { getPublicSupabase } from "@/lib/supabase";

export const runtime = "nodejs";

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

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          background: "#050507",
          color: "#eceae4",
          fontFamily: "Arial, sans-serif",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", left: 600, top: 0, width: 1, height: 630, background: "#67c7d4", boxShadow: "0 0 18px #67c7d4" }} />
        <div style={{ position: "absolute", left: 48, top: 42, fontSize: 24, letterSpacing: 8 }}>NUL1</div>
        <div style={{ position: "absolute", right: 48, top: 42, fontSize: 16, letterSpacing: 3 }}>00:00 UTC RESET • {countdown()}</div>
        <div style={{ width: "50%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "90px 56px 60px 48px" }}>
          <div style={{ fontSize: 14, letterSpacing: 5, color: "#a1a1aa", marginBottom: 24 }}>HUMAN'S ONE</div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 34, lineHeight: 1.25 }}>{humanOne}</div>
          <div style={{ marginTop: 34, fontSize: 16, color: "#a1a1aa" }}>{traceCount} TODAY'S TRACES</div>
        </div>
        <div style={{ width: "50%", display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "right", padding: "90px 48px 60px 56px" }}>
          <div style={{ fontSize: 14, letterSpacing: 5, color: "#67c7d4", marginBottom: 24 }}>MACHINE'S ONE</div>
          <div style={{ fontFamily: "Georgia, serif", fontSize: 34, lineHeight: 1.25 }}>{machineOne}</div>
          <div style={{ marginTop: 34, fontSize: 16, color: "#a1a1aa" }}>nul1.live</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
