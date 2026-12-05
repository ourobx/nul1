"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

export const AudioEngine = () => {
  const [muted, setMuted] = useState(true);
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => () => {
    contextRef.current?.close();
  }, []);

  const toggle = () => {
    if (!contextRef.current) {
      contextRef.current = new AudioContext();
    }
    if (muted) {
      contextRef.current.resume();
    }
    setMuted((current) => !current);
  };

  return (
    <button className="sound-button" type="button" onClick={toggle} aria-label={muted ? "Sesi aç" : "Sesi kapat"}>
      {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
    </button>
  );
};
