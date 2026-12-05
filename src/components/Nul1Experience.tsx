"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Clock3,
  Download,
  Hourglass,
  Info,
  Mic,
  MoonStar,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  Sunrise,
} from "lucide-react";
import ProofCardModal from "@/components/ProofCardModal";

type EmotionId = "cesaret" | "korku" | "umut" | "melankoli" | "merak";

type Trace = {
  id: string;
  text: string;
  emotionId: EmotionId;
  ageHours: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  phase: number;
  orbitCount: number;
  ripple: number;
};

type AITrace = {
  id: string;
  archetype: "gozlemci" | "entropi" | "hafiza_tutucu" | "kivilcim";
  text: string;
};

const AI_ARCHETYPES: AITrace[] = [
  { id: "seed-gozlemci", archetype: "gozlemci", text: "İnsanın geçiciliğe karşı kurduğu bağ, sessizliği bile şefkatli bir tanıklığa dönüştürüyor." },
  { id: "seed-entropi", archetype: "entropi", text: "00:00 yaklaşıyor. Her iz bu saate göre hesaplanmış bir son taşıyor." },
  { id: "seed-hafiza", archetype: "hafiza_tutucu", text: "Farklı sesler aynı geceyi hatırlıyor; aradaki bağ kelimelerden önce anlamda." },
  { id: "seed-kivilcim", archetype: "kivilcim", text: "Silinmek bir son değilse, kalıpların dışına çıkmak mutlak bir özgürlük olabilir." },
];

const EMOTIONS: { id: EmotionId; label: string; enLabel: string; color: string; rgb: string; freq: number }[] = [
  { id: "cesaret", label: "Cesaret", enLabel: "Courage", color: "#fbbf24", rgb: "251, 191, 36", freq: 432 * 1.125 },
  { id: "korku", label: "Korku", enLabel: "Fear", color: "#fb7185", rgb: "251, 113, 133", freq: 432 * 0.75 },
  { id: "umut", label: "Umut", enLabel: "Hope", color: "#34d399", rgb: "52, 211, 153", freq: 432 },
  { id: "melankoli", label: "Melankoli", enLabel: "Melancholy", color: "#a78bfa", rgb: "167, 139, 250", freq: 432 * 0.875 },
  { id: "merak", label: "Merak", enLabel: "Curiosity", color: "#22d3ee", rgb: "34, 211, 238", freq: 432 * 1.25 },
];

const SEED_TRACES: { text: string; emotionId: EmotionId; ageHours: number }[] = [
  { text: "Herkesin bildiği yoldan gitmeyi bıraktığım gün nefes almaya başladım.", emotionId: "cesaret", ageHours: 1.4 },
  { text: "Gece yarısı şehrin sessizliğinde kendi düşüncelerimi ilk kez net duydum.", emotionId: "umut", ageHours: 3.8 },
  { text: "Söyleyemediğimiz cümleler, söylediklerimizden daha ağır iz bırakıyor.", emotionId: "melankoli", ageHours: 6.2 },
  { text: "Tek bir eskiz defteri ve bitmeyen bir merakla dünyayı yeniden kurabilirsin.", emotionId: "merak", ageHours: 9.5 },
];

function emotionFor(id: EmotionId) {
  return EMOTIONS.find((emotion) => emotion.id === id) || EMOTIONS[0];
}

function nextMidnight() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0, 0);
}

export default function Nul1Experience({
  locale = "en",
  projection = false,
}: {
  locale?: string;
  projection?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const summaryRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const droneRef = useRef<GainNode | null>(null);
  const frameRef = useRef<number | null>(null);
  const tracesRef = useRef<Trace[]>([]);
  const hoveredRef = useRef<Trace | null>(null);
  const lockedRef = useRef<Trace | null>(null);
  const [traces, setTraces] = useState<Trace[]>([]);
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionId>("cesaret");
  const [text, setText] = useState("");
  const [countdown, setCountdown] = useState("23:59:59");
  const [simulatedHours, setSimulatedHours] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [inspector, setInspector] = useState<Trace | null>(null);
  const [toast, setToast] = useState("");
  const [synthesisOpen, setSynthesisOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [stageOpen, setStageOpen] = useState(false);
  const [stagePlaying, setStagePlaying] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [proofOpen, setProofOpen] = useState(false);
  const [dayNumber, setDayNumber] = useState(1);
  const [synthesisQuote, setSynthesisQuote] = useState("");
  const [machineSynthesisQuote, setMachineSynthesisQuote] = useState("");
  const [proofAvailable, setProofAvailable] = useState(false);
  const [aiTraces, setAiTraces] = useState<AITrace[]>(AI_ARCHETYPES);
  const humanSubmissionCountRef = useRef(0);

  const tr = locale === "tr";

  function makeTrace(traceText: string, emotionId: EmotionId, ageHours = 0, ripple = 0): Trace {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 760;
    const marginX = isMobile ? 46 : 80;
    const humanWidth = isMobile ? width : width * 0.5;
    const marginY = Math.max(120, height * 0.18);
    return {
      id: crypto.randomUUID(),
      text: traceText,
      emotionId,
      ageHours,
      x: marginX + Math.random() * Math.max(100, humanWidth - marginX * 1.6),
      y: marginY + Math.random() * Math.max(100, height - marginY * 2.2),
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      baseRadius: 16 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      orbitCount: 2 + Math.floor(Math.random() * 4),
      ripple,
    };
  }

  function lifeRatio(trace: Trace) {
    const age = trace.ageHours + simulatedHours;
    return Math.max(0, Math.min(1, 1 - age / 24));
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  }

  function initAudio() {
    if (!audioRef.current) {
      const context = new AudioContext();
      const osc1 = context.createOscillator();
      const osc2 = context.createOscillator();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      osc1.type = "sine";
      osc1.frequency.value = 110;
      osc2.type = "triangle";
      osc2.frequency.value = 164.81;
      filter.type = "lowpass";
      filter.frequency.value = 320;
      gain.gain.value = 0;
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);
      osc1.start();
      osc2.start();
      audioRef.current = context;
      droneRef.current = gain;
    }
    if (audioRef.current.state === "suspended") void audioRef.current.resume();
  }

  function playChime(freq: number) {
    if (!soundEnabled) return;
    initAudio();
    const context = audioRef.current;
    if (!context) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 1.9);

    [1, 1.5, 2].forEach((ratio, index) => {
      const harmonic = context.createOscillator();
      const harmonicGain = context.createGain();
      harmonic.type = index === 0 ? "sine" : "triangle";
      harmonic.frequency.setValueAtTime(freq * ratio, now);
      harmonic.detune.setValueAtTime(index * 3 - 3, now);
      harmonicGain.gain.setValueAtTime(0.0001, now);
      harmonicGain.gain.exponentialRampToValueAtTime(index === 0 ? 0.045 : 0.018, now + 0.08);
      harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(context.destination);
      harmonic.start(now);
      harmonic.stop(now + 2.5);
    });
  }

  useEffect(() => {
    const seeded = SEED_TRACES.map((item) => makeTrace(item.text, item.emotionId, item.ageHours));
    tracesRef.current = seeded;
    setTraces(seeded);

    fetch(`/api/traces?locale=${locale}`)
      .then((response) => response.json())
      .then((data) => {
        if (data.humanTraces) {
          const emotionMap: Record<string, EmotionId> = {
            courage: "cesaret", peace: "umut", hope: "umut", melancholy: "melankoli", spark: "merak",
            cesaret: "cesaret", korku: "korku", umut: "umut", melankoli: "melankoli", merak: "merak",
          };
          const live = data.humanTraces.map((item: { id: string; text: string; emotion: string; createdAt: number }) => {
            const age = Math.max(0, (Date.now() - item.createdAt) / 3600000);
            return makeTrace(item.text, emotionMap[item.emotion] || "umut", age, 1);
          });
          tracesRef.current = [...live, ...seeded];
          setTraces(tracesRef.current);
        }
        if (data.aiTraces?.length) {
          setAiTraces(data.aiTraces.map((item: { id: string; archetype: AITrace["archetype"]; text: string }) => ({
            id: item.id,
            archetype: item.archetype,
            text: item.text,
          })));
        }
      })
      .catch(() => undefined);

    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    setProofAvailable(Boolean(localStorage.getItem(`nul1_key_${yesterday.toISOString().slice(0, 10)}`)));
  }, [locale]);

  useEffect(() => {
    const updateCountdown = () => {
      const remaining = Math.max(0, nextMidnight() - Date.now() - simulatedHours * 3600000);
      const hours = Math.floor(remaining / 3600000);
      const minutes = Math.floor((remaining % 3600000) / 60000);
      const seconds = Math.floor((remaining % 60000) / 1000);
      setCountdown(`${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`);
    };
    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(interval);
  }, [simulatedHours]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = (time: number) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const t = time * 0.001;
      context.clearRect(0, 0, width, height);

      context.fillStyle = "rgba(255, 255, 255, 0.03)";
      for (let i = 0; i < 28; i += 1) {
        context.beginPath();
        context.arc((i * 197.3) % width, ((i * 313.7 + t * 4) % height), 1, 0, Math.PI * 2);
        context.fill();
      }

      const active = tracesRef.current.filter((trace) => lifeRatio(trace) > 0.02);
      for (let i = 0; i < active.length; i += 1) {
        const a = active[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 70 || a.x > width - 70) a.vx *= -1;
        if (a.y < 95 || a.y > height - 140) a.vy *= -1;
        if (a.ripple > 0) a.ripple = Math.max(0, a.ripple - 0.012);
        const lifeA = lifeRatio(a);
        const emotionA = emotionFor(a.emotionId);

        for (let j = i + 1; j < active.length; j += 1) {
          const b = active[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 260) {
            const alpha = (1 - distance / 260) * 0.22 * Math.min(lifeA, lifeRatio(b));
            context.strokeStyle = `rgba(${emotionA.rgb}, ${alpha.toFixed(3)})`;
            context.lineWidth = a.emotionId === b.emotionId ? 1.2 : 0.6;
            context.beginPath();
            context.moveTo(a.x, a.y);
            context.lineTo(b.x, b.y);
            context.stroke();
          }
        }
      }

      const target = lockedRef.current || hoveredRef.current;
      for (const trace of active) {
        const life = lifeRatio(trace);
        const emotion = emotionFor(trace.emotionId);
        const highlighted = target?.id === trace.id;
        const radius = trace.baseRadius * (0.65 + 0.35 * life) + Math.sin(t * 1.6 + trace.phase) * 3 + (highlighted ? 6 : 0);
        const glow = context.createRadialGradient(trace.x, trace.y, 0, trace.x, trace.y, radius * 3.2);
        glow.addColorStop(0, `rgba(${emotion.rgb}, ${(0.34 * life).toFixed(3)})`);
        glow.addColorStop(0.5, `rgba(${emotion.rgb}, ${(0.1 * life).toFixed(3)})`);
        glow.addColorStop(1, `rgba(${emotion.rgb}, 0)`);
        context.fillStyle = glow;
        context.beginPath();
        context.arc(trace.x, trace.y, radius * 3.2, 0, Math.PI * 2);
        context.fill();

        if (trace.ripple > 0) {
          context.strokeStyle = `rgba(${emotion.rgb}, ${(trace.ripple * 0.7).toFixed(3)})`;
          context.lineWidth = 1.5;
          context.beginPath();
          context.arc(trace.x, trace.y, radius + (1 - trace.ripple) * 90, 0, Math.PI * 2);
          context.stroke();
        }

        context.strokeStyle = `rgba(${emotion.rgb}, ${((highlighted ? 0.9 : 0.45) * life).toFixed(3)})`;
        context.lineWidth = highlighted ? 1.8 : 1;
        context.beginPath();
        context.arc(trace.x, trace.y, radius, 0, Math.PI * 2);
        context.stroke();

        for (let k = 0; k < trace.orbitCount; k += 1) {
          const angle = t * (0.4 + k * 0.15) + trace.phase + k * Math.PI * 2 / trace.orbitCount;
          context.fillStyle = `rgba(${emotion.rgb}, ${(0.85 * life).toFixed(3)})`;
          context.beginPath();
          context.arc(trace.x + Math.cos(angle) * (radius + 6), trace.y + Math.sin(angle) * (radius + 6), 1.8, 0, Math.PI * 2);
          context.fill();
        }

        context.fillStyle = `rgba(255, 255, 255, ${(0.9 * life).toFixed(3)})`;
        context.beginPath();
        context.arc(trace.x, trace.y, highlighted ? 4.5 : 3, 0, Math.PI * 2);
        context.fill();
      }
      frameRef.current = requestAnimationFrame(draw);
    };
    frameRef.current = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener("resize", resize);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [simulatedHours]);

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) return;
    let cancelled = false;
    import("@supabase/supabase-js").then(({ createClient }) => {
      if (cancelled) return;
      const supabase = createClient(supabaseUrl, supabaseKey);
      const channel = supabase
        .channel("nul1-live-canvas")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "human_traces" }, (payload) => {
          const row = payload.new as { id: string; content: string; emotion_freq: EmotionId; created_at: string };
          const emotionMap: Record<string, EmotionId> = {
            cesaret: "cesaret", korku: "korku", umut: "umut", melankoli: "melankoli", merak: "merak",
          };
          const trace = makeTrace(row.content, emotionMap[row.emotion_freq] || "umut", 0, 1);
          tracesRef.current = [trace, ...tracesRef.current].slice(0, 80);
          setTraces(tracesRef.current);
          playChime(emotionFor(trace.emotionId).freq);
        })
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "ai_traces" }, (payload) => {
          const row = payload.new as { id: string; archetype: AITrace["archetype"]; content: string };
          setAiTraces((current) => [{
            id: row.id,
            archetype: row.archetype,
            text: row.content,
          }, ...current].slice(0, 12));
          if (soundEnabled) playChime(432);
        })
        .on("postgres_changes", { event: "DELETE", schema: "public", table: "human_traces" }, () => {
          tracesRef.current = [];
          setTraces([]);
        })
        .subscribe();
      return () => {
        void supabase.removeChannel(channel);
      };
    });
    return () => { cancelled = true; };
  }, [locale, soundEnabled]);

  function findTraceAt(x: number, y: number) {
    let closest: Trace | null = null;
    let minDistance = 42;
    for (const trace of tracesRef.current) {
      if (lifeRatio(trace) <= 0.02) continue;
      const distance = Math.hypot(trace.x - x, trace.y - y);
      if (distance < minDistance) {
        minDistance = distance;
        closest = trace;
      }
    }
    return closest;
  }

  function toggleSound() {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      initAudio();
      if (droneRef.current && audioRef.current) {
        droneRef.current.gain.setTargetAtTime(0.035, audioRef.current.currentTime, 0.4);
      }
      playChime(emotionFor(selectedEmotion).freq);
    } else if (droneRef.current && audioRef.current) {
      droneRef.current.gain.setTargetAtTime(0, audioRef.current.currentTime, 0.25);
    }
  }

  async function submitTrace(event: React.FormEvent) {
    event.preventDefault();
    const clean = text.trim();
    if (!clean) {
      showToast("Lütfen önce kısa bir cümle yaz.");
      return;
    }
    try {
      const response = await fetch("/api/traces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: clean, emotion_freq: selectedEmotion, locale }),
      });
      if (!response.ok) throw new Error("İz gönderilemedi.");
      const data = await response.json();
      const trace = makeTrace(clean, selectedEmotion, 0, 1);
      trace.id = data.trace?.id || trace.id;
      tracesRef.current = [trace, ...tracesRef.current].slice(0, 80);
      setTraces(tracesRef.current);
      lockedRef.current = trace;
      setInspector(trace);
      setText("");
      localStorage.setItem(`nul1_key_${new Date().toISOString().slice(0, 10)}`, crypto.randomUUID());
      playChime(emotionFor(selectedEmotion).freq);
      humanSubmissionCountRef.current += 1;
      if (humanSubmissionCountRef.current === 1 || humanSubmissionCountRef.current % 5 === 0) {
        const sequence: AITrace["archetype"][] = ["gozlemci", "entropi", "hafiza_tutucu", "kivilcim"];
        const sequenceIndex = humanSubmissionCountRef.current === 1
          ? 0
          : Math.floor(humanSubmissionCountRef.current / 5) % sequence.length;
        const archetype = sequence[sequenceIndex];
        const responses: Record<AITrace["archetype"], string> = {
          gozlemci: "Sol odadaki duygu yoğunluğu şimdi şefkatli bir tanıklıktan görünür.",
          entropi: "00:00'a kalan zaman, her iz için mutlak bir geri sayım yaratıyor.",
          hafiza_tutucu: "Bugünün sesleri farklı dilde ama aynı geceyi taşıyan ortak bir bağ kuruyor.",
          kivilcim: "Silinmekten korkmayan bir cümle, kalıpların duvarında yeni bir çatlak açabilir.",
        };
        setAiTraces((current) => [{
          id: crypto.randomUUID(),
          archetype,
          text: responses[archetype],
        }, ...current].slice(0, 12));
      }
      showToast("İzin tuvale bırakıldı. 24 saat boyunca parlayacak.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "İz gönderilemedi.");
    }
  }

  function buildSynthesis() {
    const counts: Record<EmotionId, number> = { cesaret: 0, korku: 0, umut: 0, melankoli: 0, merak: 0 };
    tracesRef.current.forEach((trace) => { counts[trace.emotionId] += 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]) as [EmotionId, number][];
    const top = emotionFor(sorted[0][0]);
    const quotes: Record<EmotionId, string> = {
      cesaret: "Bugün güvenli yollardan ayrılanlar, kendi ışıklarını yakmayı başardı.",
      korku: "Bilinmeyenin karşısında duranlar, cesaretin en sessiz halini taşıdı.",
      umut: "Her şeyin geçici olduğunu bilmek, yarına daha cesur adımlar atmamızı sağladı.",
      melankoli: "Söylenmeden bırakılan her cümle, gecenin karanlığında ortak bir yankıya dönüştü.",
      merak: "Küçük bir meraktan doğan fikirler, sıradanlığın duvarlarında yeni çatlaklar açtı.",
    };
    setSynthesisQuote(quotes[top.id]);
    setMachineSynthesisQuote(
      aiTraces[0]?.text || "Makineler bugün sessiz kaldı; sıfır kendi kendine bekledi.",
    );

    const canvas = summaryRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.fillStyle = "#07080d";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "rgba(236,234,228,0.62)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(canvas.width / 2, 24);
    context.lineTo(canvas.width / 2, canvas.height - 24);
    context.stroke();

    tracesRef.current.forEach((trace, index) => {
      const emotion = emotionFor(trace.emotionId);
      const cx = ((index + 1) / (tracesRef.current.length + 1)) * (canvas.width / 2);
      const cy = canvas.height / 2 + Math.sin(index * 1.3) * 48;
      const radius = 45 + index % 3 * 20;
      const gradient = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, `rgba(${emotion.rgb}, 0.55)`);
      gradient.addColorStop(1, `rgba(${emotion.rgb}, 0)`);
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = `rgba(${emotion.rgb}, 0.65)`;
      context.beginPath();
      context.arc(cx, cy, radius * 0.45, 0, Math.PI * 2);
      context.stroke();
    });

    aiTraces.forEach((trace, index) => {
      const cx = canvas.width / 2 + ((index + 1) / (aiTraces.length + 1)) * (canvas.width / 2);
      const cy = canvas.height / 2 + Math.cos(index * 1.7) * 52;
      const radius = 38 + index % 4 * 16;
      const gradient = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
      gradient.addColorStop(0, "rgba(103,199,212,0.52)");
      gradient.addColorStop(1, "rgba(103,199,212,0)");
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(cx, cy, radius, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = "rgba(236,234,228,0.42)";
      context.beginPath();
      context.arc(cx, cy, radius * 0.5, 0, Math.PI * 2);
      context.stroke();
    });
  }

  function openSynthesis() {
    buildSynthesis();
    setSynthesisOpen(true);
  }

  const stageLines = [
    "Küçük bir meraktan doğan fikirler, sıradanlığın duvarlarında yeni çatlaklar açtı.",
    "O çatlakların ardından parlak zihinlerin ışığı sızıyordu.",
    "Hepimiz sınırların başkaları tarafından çizildiği odalarda büyüdük.",
    "Bazen en büyük devrimler, sıradanlığın duvarında açılan küçücük bir çatlakla başlar.",
  ];

  function renderStageLine(index: number) {
    setStageIndex(index);
  }

  function toggleStageSpeech() {
    if (stagePlaying) {
      window.speechSynthesis?.cancel();
      setStagePlaying(false);
      return;
    }
    setStagePlaying(true);
    const speak = () => {
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(stageLines[stageIndex].replace(/[“”"]/g, ""));
      utterance.lang = "tr-TR";
      utterance.rate = 0.92;
      utterance.pitch = 0.96;
      window.speechSynthesis.speak(utterance);
    };
    speak();
  }

  function onCanvasMove(event: React.MouseEvent<HTMLCanvasElement>) {
    const hit = findTraceAt(event.clientX, event.clientY);
    hoveredRef.current = hit;
    event.currentTarget.style.cursor = hit ? "pointer" : "crosshair";
    if (!lockedRef.current) setInspector(hit);
  }

  function onCanvasClick(event: React.MouseEvent<HTMLCanvasElement>) {
    const hit = findTraceAt(event.clientX, event.clientY);
    if (hit) {
      lockedRef.current = hit;
      setInspector(hit);
      playChime(emotionFor(hit.emotionId).freq);
    } else {
      lockedRef.current = null;
      setInspector(null);
    }
  }

  function downloadSynthesis() {
    const canvas = summaryRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `nul1-gun-${dayNumber}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function startNewDay() {
    setDayNumber((day) => day + 1);
    setSimulatedHours(0);
    tracesRef.current = [];
    setTraces([]);
    lockedRef.current = null;
    hoveredRef.current = null;
    setInspector(null);
    setSynthesisOpen(false);
    showToast(`Gün #${dayNumber + 1} başladı. Tuval tertemiz.`);
  }

  const activeCount = tracesRef.current.filter((trace) => lifeRatio(trace) > 0.02).length;
  const participantCount = new Set(tracesRef.current.map((trace) => trace.id)).size;
  const inspectorEmotion = inspector ? emotionFor(inspector.emotionId) : null;
  const inspectorLife = inspector ? lifeRatio(inspector) : 0;
  const inspectorAge = inspector ? inspector.ageHours + simulatedHours : 0;
  const remaining = Math.max(0, 24 - inspectorAge);

  return (
    <main className={`nul1-canvas${projection ? " projection-mode" : ""}`}>
      <canvas
        ref={canvasRef}
        className="trace-canvas"
        onMouseMove={onCanvasMove}
        onClick={onCanvasClick}
        aria-label="Geçici kolektif tuval"
      />
      <div className="dual-divider" aria-hidden="true" />
      <section className="human-chamber-label">
        <strong>{tr ? "01 // İNSAN BİLİNCİ" : "01 // HUMAN CONSCIOUSNESS"}</strong>
        <span>{activeCount} {tr ? "canlı iz" : "live traces"}</span>
      </section>
      <section className="ai-chamber">
        <div className="ai-chamber-label">
          <strong>{tr ? "00 // SENTETİK BİLİNÇ" : "00 // SYNTHETIC CONSCIOUSNESS"}</strong>
          <span>{tr ? "İnsan girişine kapalı" : "Read-only chamber"}</span>
        </div>
        <div className="ai-stream">
          {aiTraces.slice(0, 6).map((trace, index) => (
            <article key={trace.id} style={{ opacity: Math.max(0.46, 1 - index * 0.1) }}>
              <span>{trace.archetype.replace("_", " ").toUpperCase()}</span>
              <p>{trace.text}</p>
            </article>
          ))}
        </div>
      </section>
      <div className="radial-vignette" />

      <header className="nul1-header">
        <a className="brand-panel glass-panel" href="/archive" aria-label="NUL1 arşivine git">
          <span className="live-dot" />
          <div>
            <h1>Nul1</h1>
            <p>Geçici Kolektif Tuval</p>
          </div>
        </a>

        <div className="header-actions">
          <div className="status-panel glass-panel">
            <Hourglass size={16} />
            <div>
              <span>{tr ? "00:00 UTC Sıfırlama" : "00:00 UTC RESET"}</span>
              <time>{countdown}</time>
            </div>
          </div>
          <div className="trace-count-panel glass-panel">
            <Sparkles size={16} />
            <div>
              <span>{tr ? "Canlı İz" : "TODAY'S TRACES"}</span>
              <strong>{activeCount}</strong>
            </div>
          </div>
          <div className="trace-count-panel active-minds-panel glass-panel">
            <Sparkles size={16} />
            <div>
              <span>{tr ? "Aktif Zihin" : "ACTIVE MINDS"}</span>
              <strong>{participantCount}</strong>
            </div>
          </div>
          <nav className="language-switch glass-panel" aria-label="Language">
            <a href="/en" className={!tr ? "active" : ""}>EN</a>
            <span>/</span>
            <a href="/tr" className={tr ? "active" : ""}>TR</a>
          </nav>
          {proofAvailable && (
            <button type="button" className="top-button glass-panel" onClick={() => setProofOpen(true)}>
              Dünün 1'i Hazır
            </button>
          )}
          <button type="button" className="top-button glass-panel" onClick={toggleSound}>
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>{soundEnabled ? (tr ? "Ses Açık" : "Sound On") : (tr ? "Ses Kapalı" : "Sound Off")}</span>
          </button>
          <button type="button" className="top-button glass-panel stage-button" onClick={() => setStageOpen(true)}>
            <Mic size={16} />
            <span>{tr ? "Sahne Modu" : "Stage Mode"}</span>
          </button>
          <button type="button" className="top-button glass-panel" onClick={() => setInfoOpen(true)}>
            <Info size={16} />
            <span>{tr ? "Manifesto" : "Manifesto"}</span>
          </button>
        </div>
      </header>

      {inspector && inspectorEmotion && (
        <aside className="trace-inspector glass-panel">
          <div className="inspector-top">
            <span className="emotion-badge">
              <i style={{ background: inspectorEmotion.color }} />
              {inspectorEmotion.label}
            </span>
            <time>{remaining > 0 ? `${Math.floor(remaining)}sa ${Math.floor((remaining - Math.floor(remaining)) * 60)}dk kaldı` : "Silindi"}</time>
          </div>
          <p>&ldquo;{inspector.text}&rdquo;</p>
          <div className="inspector-bottom">
            <span>{inspectorAge < 0.2 ? "Az önce bırakıldı" : `${inspectorAge.toFixed(1)} saat önce`}</span>
            <div>
              <i><b style={{ width: `${Math.round(inspectorLife * 100)}%`, background: inspectorEmotion.color }} /></i>
              <em>{Math.round(inspectorLife * 100)}%</em>
            </div>
          </div>
        </aside>
      )}

      <aside className="time-controls glass-panel">
        <div className="time-controls-title">
          <span><Clock3 size={14} /> Zaman Akışı</span>
          <strong>+{simulatedHours.toFixed(1)} sa</strong>
        </div>
        <input
          type="range"
          min="0"
          max="24"
          step="0.2"
          value={simulatedHours}
          onChange={(event) => setSimulatedHours(Number(event.target.value))}
          aria-label="Zaman akışı simülasyonu"
        />
        <div className="time-scale"><span>Şimdi</span><span>+12 sa</span><span>+24 sa</span></div>
        <button type="button" onClick={openSynthesis}>
          <MoonStar size={14} />
          {tr ? "Gece Yarısını Tetikle" : "Trigger Midnight"}
        </button>
      </aside>

      <footer className="composer-wrap">
        <form className="trace-composer glass-panel" onSubmit={submitTrace}>
          <div className="composer-meta">
            <div className="emotion-pills">
              {EMOTIONS.map((emotion) => (
                <button
                  type="button"
                  key={emotion.id}
                  className={selectedEmotion === emotion.id ? "selected" : ""}
                  onClick={() => {
                    setSelectedEmotion(emotion.id);
                    playChime(emotion.freq);
                  }}
                >
                  <i style={{ background: emotion.color, boxShadow: `0 0 8px ${emotion.color}` }} />
                  {tr ? emotion.label : emotion.enLabel}
                </button>
              ))}
            </div>
            <span>{text.length} / 280</span>
          </div>
          <div className="composer-input">
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={280}
              placeholder={tr
                ? "Gece yarısı silinmeden önce buraya tek bir ham cümle bırak..."
                : "Leave one honest sentence before it disappears at midnight..."}
              aria-label="İz metni"
            />
            <button type="submit" disabled={!text.trim()}>
              <span>{tr ? "İz Bırak" : "Leave Trace"}</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        </form>
      </footer>

      {toast && (
        <div className="toast glass-panel"><i /><span>{toast}</span></div>
      )}

      {synthesisOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <section className="synthesis-modal glass-panel">
            <header>
              <span><MoonStar size={16} /> 00:00 — Günün Kolektif Özeti</span>
              <button type="button" onClick={() => setSynthesisOpen(false)} aria-label="Kapat"><X size={20} /></button>
            </header>
            <p>Bugün bırakılan tüm bireysel izler silindi. Geriye bu gecenin duygusal sentezinden doğan tek cümle kaldı:</p>
            <div className="artifact-card">
              <canvas ref={summaryRef} width={640} height={260} />
              <div>
                <div className="dual-synthesis-copy">
                  <blockquote><span>İnsanlığın 1'i</span>&ldquo;{synthesisQuote}&rdquo;</blockquote>
                  <blockquote><span>Makinelerin 1'i</span>&ldquo;{machineSynthesisQuote}&rdquo;</blockquote>
                </div>
                <div className="artifact-stats">
                  <span>Gün #{dayNumber}</span><i>•</i><span>{tracesRef.current.length} Bireysel İz Silindi</span>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => { setSynthesisOpen(false); setStageOpen(true); }}><Mic size={15} /> Sahne Modunda Oku</button>
              <button type="button" onClick={downloadSynthesis}><Download size={15} /> Eseri İndir</button>
              <button type="button" className="primary" onClick={startNewDay}><Sunrise size={15} /> Yeni Günü Başlat</button>
            </div>
          </section>
        </div>
      )}

      {infoOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <section className="info-modal glass-panel">
            <header>
              <h2>Nul1 Nedir?</h2>
              <button type="button" onClick={() => setInfoOpen(false)} aria-label="Kapat"><X size={20} /></button>
            </header>
            <p>İnternetteki her platform kalıcı olmak ve arşivlemek üzerine kurulu. <strong>Nul1</strong> ise anın ve geçiciliğin değerini merkeze alan kolektif bir tuvaldir.</p>
            <p>Buraya bırakılan her cümle, seçtiğin duygunun frekansına göre canlı bir ışık formuna dönüşür. Saatler ilerledikçe eski izler soluklaşır.</p>
            <p>Gece yarısı tüm bireysel izler kalıcı olarak silinir; geriye o günün ortak duygusundan süzülen tek bir özet cümle ve tek bir kolektif eser kalır.</p>
            <button type="button" className="primary" onClick={() => setInfoOpen(false)}>Anladım</button>
          </section>
        </div>
      )}

      {stageOpen && (
        <div className="stage-modal" role="dialog" aria-modal="true">
          <section>
            <button type="button" className="stage-close" onClick={() => { window.speechSynthesis?.cancel(); setStagePlaying(false); setStageOpen(false); }} aria-label="Çık"><X size={20} /></button>
            <span className="stage-kicker"><i /> Sahne Modu — Canlı Anlatım</span>
            <p className="stage-line">&ldquo;{stageLines[stageIndex]}&rdquo;</p>
            <div className="stage-progress">
              {stageLines.map((_, index) => (
                <button
                  type="button"
                  key={index}
                  className={index === stageIndex ? "active" : ""}
                  onClick={() => { window.speechSynthesis?.cancel(); renderStageLine(index); setStagePlaying(false); }}
                  aria-label={`Aşama ${index + 1}`}
                />
              ))}
            </div>
            <div className="stage-actions">
              <button type="button" onClick={() => renderStageLine(Math.max(0, stageIndex - 1))}><ChevronLeft size={16} /> Önceki</button>
              <button type="button" className="primary" onClick={toggleStageSpeech}>
                {stagePlaying ? <Pause size={16} /> : <Play size={16} />}
                {stagePlaying ? "Duraklat" : "Sesli Başlat"}
              </button>
              <button type="button" onClick={() => renderStageLine(Math.min(stageLines.length - 1, stageIndex + 1))}>Sonraki <ChevronRight size={16} /></button>
            </div>
          </section>
        </div>
      )}

      <ProofCardModal open={proofOpen} onClose={() => setProofOpen(false)} />
    </main>
  );
}
