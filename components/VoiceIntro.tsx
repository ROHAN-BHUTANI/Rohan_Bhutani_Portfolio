"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { VOICE_SCRIPT } from "@/lib/content";

/** Opt-in spoken intro. Never autoplays; the transcript is always available as text. */
export default function VoiceIntro() {
  const supported = useSyncExternalStore(
    () => () => {},
    () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window,
    () => false,
  );
  const [playing, setPlaying] = useState(false);
  const utter = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    const stop = () => window.speechSynthesis?.cancel();
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, []);

  const toggle = () => {
    const synth = window.speechSynthesis;
    if (playing) {
      synth.cancel();
      setPlaying(false);
      return;
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(VOICE_SCRIPT);
    const voices = synth.getVoices();
    u.voice = voices.find((v) => v.lang === "en-IN") ?? voices.find((v) => v.lang.startsWith("en")) ?? null;
    u.lang = u.voice?.lang ?? "en-US";
    u.rate = 0.98;
    u.onend = u.onerror = () => setPlaying(false);
    utter.current = u;
    synth.speak(u);
    setPlaying(true);
  };

  return (
    <div className="mt-6 max-w-xl">
      <div className="flex flex-wrap items-center gap-3">
        {supported && (
          <button type="button" onClick={toggle} aria-pressed={playing} className="btn btn-ghost !py-2 text-sm">
            <span aria-hidden="true">{playing ? "■" : "▶"}</span>
            {playing ? "Stop the intro" : "Hear a short intro"}
          </button>
        )}
        <details className="text-sm text-muted">
          <summary className="cursor-pointer rounded px-1 py-1 hover:text-fg">Read the intro</summary>
          <p className="mt-2 leading-relaxed">{VOICE_SCRIPT}</p>
        </details>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {playing ? "Intro playing" : ""}
      </p>
    </div>
  );
}
