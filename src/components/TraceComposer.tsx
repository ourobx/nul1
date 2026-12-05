"use client";

import { useState } from "react";

type EmotionId = "courage" | "peace" | "melancholy" | "spark" | "hope";

export const TraceComposer = ({
  onTraceSubmit,
  locale,
}: {
  onTraceSubmit: (trace: {
    text: string;
    emotion: EmotionId;
    locale: string;
  }) => void;
  locale: string;
}) => {
  const tr = locale === "tr";
  const [text, setText] = useState("");
  const [emotion, setEmotion] = useState<EmotionId>("hope");
  const emotions: EmotionId[] = ["courage", "peace", "melancholy", "spark", "hope"];

  return (
    <form
      className="trace-composer"
      onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim()) return;
        onTraceSubmit({ text: text.trim(), emotion, locale });
        setText("");
      }}
    >
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={140}
        placeholder={tr ? "Bugün ne taşıyorsun?" : "What are you carrying today?"}
      />
      <div>
        {emotions.map((item) => (
          <button
            type="button"
            key={item}
            onClick={() => setEmotion(item)}
            aria-pressed={emotion === item}
          >
            {item}
          </button>
        ))}
        <button type="submit" disabled={!text.trim()}>
          {tr ? "Gönder" : "Send"}
        </button>
      </div>
    </form>
  );
};
