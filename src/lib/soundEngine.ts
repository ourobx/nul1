export type EmotionFrequency = "cesaret" | "korku" | "umut" | "melankoli" | "merak";

const frequencies: Record<EmotionFrequency, number> = {
  cesaret: 432 * 1.125,
  korku: 432 * 0.75,
  umut: 432,
  melankoli: 432 * 0.875,
  merak: 432 * 1.25,
};

let context: AudioContext | null = null;

export function getSoundEngine() {
  return {
    async play(emotion: EmotionFrequency, muted = false) {
      if (muted) return;
      if (!context) context = new AudioContext();
      if (context.state === "suspended") await context.resume();

      const now = context.currentTime;
      const master = context.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.exponentialRampToValueAtTime(0.075, now + 0.12);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      master.connect(context.destination);

      [1, 1.5, 2].forEach((ratio, index) => {
        const oscillator = context!.createOscillator();
        const harmonic = context!.createGain();
        oscillator.type = index === 0 ? "sine" : "triangle";
        oscillator.frequency.setValueAtTime(frequencies[emotion] * ratio, now);
        oscillator.detune.setValueAtTime(index * 4 - 4, now);
        harmonic.gain.value = index === 0 ? 0.7 : 0.18;
        oscillator.connect(harmonic);
        harmonic.connect(master);
        oscillator.start(now);
        oscillator.stop(now + 2.8);
      });
    },
    mute() {
      if (context?.state === "running") void context.suspend();
    },
    async resume() {
      if (!context) context = new AudioContext();
      if (context.state === "suspended") await context.resume();
    },
  };
}
