"use client";

import { useEffect, useRef, useState } from "react";

type Artifact = {
  artifact_date: string;
  human_one_sentence: string;
  machine_one_sentence: string;
  participant_count: number;
};

export default function ProofCardModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [artifact, setArtifact] = useState<Artifact | null>(null);

  useEffect(() => {
    if (!open) return;
    fetch("/api/archive")
      .then((response) => response.json())
      .then((data: unknown) => {
        const payload = data as { artifacts?: Artifact[] };
        setArtifact(payload.artifacts?.[0] ?? null);
      })
      .catch(() => setArtifact(null));
  }, [open]);

  useEffect(() => {
    if (!open || !artifact || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#050507";
    ctx.fillRect(0, 0, 1080, 1920);
    const glow = ctx.createLinearGradient(0, 0, 1080, 0);
    glow.addColorStop(0, "rgba(255,255,255,0)");
    glow.addColorStop(0.5, "rgba(180,225,255,0.95)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(539, 0, 2, 1920);

    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(236,234,228,0.55)";
    ctx.font = "18px monospace";
    ctx.fillText("NUL1 // GÜN #" + String(artifact.artifact_date).slice(-2), 540, 180);
    ctx.fillText(`${artifact.participant_count} KİŞİNİN ORTAK İZİ`, 540, 224);

    ctx.fillStyle = "#eceae4";
    ctx.font = "48px Georgia";
    wrapText(ctx, artifact.human_one_sentence, 540, 620, 780, 68);
    ctx.fillStyle = "rgba(236,234,228,0.7)";
    wrapText(ctx, artifact.machine_one_sentence, 540, 1160, 780, 68);

    ctx.fillStyle = "#eceae4";
    ctx.font = "92px Arial";
    ctx.fillText("NUL1", 540, 1710);
  }, [open, artifact]);

  if (!open) return null;

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `NUL1-${artifact?.artifact_date || "gun"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="proof-backdrop" role="dialog" aria-modal="true" aria-label="Katılım kanıtı">
      <button className="proof-close" type="button" onClick={onClose} aria-label="Kapat">×</button>
      <canvas ref={canvasRef} className="proof-canvas" />
      <button className="proof-download" type="button" onClick={download} disabled={!artifact}>
        {artifact ? "Kartı İndir" : "Kart hazırlanıyor"}
      </button>
    </div>
  );
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(" ");
  let line = "";
  let lineY = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, lineY);
}
