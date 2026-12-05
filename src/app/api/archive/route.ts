import { NextResponse } from "next/server";
import { getPublicSupabase } from "@/lib/supabase";

export async function GET() {
  const supabase = getPublicSupabase();
  if (!supabase) return NextResponse.json({ artifacts: [] });
  const { data, error } = await supabase
    .from("daily_artifacts")
    .select("*")
    .order("artifact_date", { ascending: false })
    .limit(30);
  if (error) return NextResponse.json({ error: "Arşiv yüklenemedi." }, { status: 500 });
  return NextResponse.json({ artifacts: data ?? [] });
}
