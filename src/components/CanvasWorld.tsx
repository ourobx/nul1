"use client";

import { useEffect, useRef } from "react";

export type EmotionId = "courage" | "peace" | "melancholy" | "spark" | "hope";

export interface Trace {
  id: string;
  text: string;
  emotion: EmotionId;
  locale: string;
  createdAt: number;
  expiresAt: number;
  seed: number;
}

const colors: Record<EmotionId, string> = {
  courage: "#ff746d",
  peace: "#67c7d4",
  melancholy: "#9485c8",
  spark: "#f3c969",
  hope: "#a8d5a2",
};

export function CanvasWorld({ traces }: { traces: Trace[]; locale?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.round(rect.width * devicePixelRatio);
      canvas.height = Math.round(rect.height * devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.scale(devicePixelRatio, devicePixelRatio);

      traces.forEach((trace, index) => {
        const x = rect.width * (0.12 + ((trace.seed * 0.76 + index * 0.09) % 0.76));
        const y = rect.height * (0.12 + (((trace.seed * 1.618 + index * 0.17) % 0.72)));
        const pulse = 3 + Math.sin(performance.now() / 1800 + index) * 1.5;
        context.beginPath();
        context.fillStyle = colors[trace.emotion];
        context.shadowBlur = 18;
        context.shadowColor = colors[trace.emotion];
        context.globalAlpha = 0.62;
        context.arc(x, y, pulse, 0, Math.PI * 2);
        context.fill();
      });

      context.globalAlpha = 1;
      context.shadowBlur = 0;
      context.setTransform(1, 0, 0, 1, 0, 0);
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
    };
  }, [traces]);

  return <canvas ref={ref} className="canvas-world" />;
}
