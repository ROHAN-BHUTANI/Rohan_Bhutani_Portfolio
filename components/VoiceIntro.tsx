"use client";
import { useRef, useState } from "react";
import { VOICE_SCRIPT } from "@/lib/content";

const SRC = "/audio/intro.mp3";

/** Opt-in voice intro, shown as a small text button beside the hero links. Never autoplays; the audio loads only on press. */
export default function VoiceIntro({ hasAudio }: { hasAudio: boolean }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [available, setAvailable] = useState<boolean>(hasAudio);
  const [playing, setPlaying] = useState(false);
  const [idx, setIdx] = useState(-1);

  const lens = VOICE_SCRIPT.map((s) => s.length);
  const total = lens.reduce((a, b) => a + b, 0);
  const onTime = () => {
    const a = audio.current;
    if (!a || !a.duration) return;
    let target = (a.currentTime / a.duration) * total, i = 0;
    while (i < lens.length - 1 && target > lens[i]) { target -= lens[i]; i++; }
    setIdx(i);
  };
  const toggle = () => {
    const a = audio.current!;
    if (playing) a.pause();
    else a.play().catch(() => setAvailable(false));
  };
  if (!available) return null;

  return (
    <>
      <button type="button" onClick={toggle} aria-pressed={playing}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-surface/90 px-4 text-sm font-medium underline decoration-fg/40 underline-offset-4 hover:decoration-fg">
        <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span> {playing ? "Pause the intro" : "Play the voice intro (optional, 45 s)"}
      </button>
      <audio ref={audio} src={SRC} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setIdx(-1); }} onTimeUpdate={onTime} />
      {playing && idx >= 0 && (
        <p aria-hidden="true" className="basis-full rounded-xl bg-surface/90 px-4 py-2 text-sm md:text-left">{VOICE_SCRIPT[idx]}</p>
      )}
    </>
  );
}

/** Static transcript of the voice intro (always available, for people who cannot or do not want to play audio). */
export function Transcript() {
  return (
    <details className="mt-3">
      <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-accent">Read the voice-intro transcript</summary>
      <p className="leading-relaxed">{VOICE_SCRIPT.join(" ")}</p>
    </details>
  );
}
