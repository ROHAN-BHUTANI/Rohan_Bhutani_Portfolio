"use client";
import { useRef, useState } from "react";
import { VOICE_SCRIPT } from "@/lib/content";

const SRC = "/audio/intro.mp3";

/** Opt-in voice intro: a pre-generated recording (see scripts/generate-intro-voice.mjs). Never autoplays. */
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

  return (
    <div className="card mt-6 p-5">
      <div className="flex flex-wrap items-center gap-4">
        {available && (
          <button type="button" onClick={toggle} aria-pressed={playing} className="btn btn-primary !py-2.5 text-sm">
            <span aria-hidden="true">{playing ? "❚❚" : "▶"}</span> {playing ? "Pause the intro" : "Play the voice intro"}
          </button>
        )}
        <p className="text-sm text-muted">{!available ? "Voice recording is not published yet. Read the intro below." : "About 45 seconds. Starts only when you press play."}</p>
      </div>
      {available && (
        <audio ref={audio} src={SRC} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setIdx(-1); }} onTimeUpdate={onTime} />
      )}
      <details open={playing || !available ? true : undefined} className="mt-2">
        <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-accent">Read the intro transcript</summary>
        <p className="leading-relaxed" aria-label="Intro transcript">
          {VOICE_SCRIPT.map((s, i) => (
            <span key={i} className={`transition-colors ${idx === i ? "rounded bg-accent/25" : ""}`}>{s} </span>
          ))}
        </p>
      </details>
    </div>
  );
}
