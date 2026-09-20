"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { setSpeaking as setAvatarSpeaking } from "./speechBus";

const SUMMARY = `Hi, I'm Rohan Bhutani. I'm a computer science engineering undergraduate
with a nine point one eight out of ten C G P A, building software across the
full development lifecycle: design, coding, testing, and debugging, plus cloud
infrastructure and applied A I and machine learning. I was a JPMorganChase
Code for Good finalist, selected from over sixty thousand applicants down to
around one hundred and eighty finalists, and I placed first at Neural Nexus
two point oh for a multimodal, explainable clinical decision support system.
Take a look around.`;

type SpeechState = "idle" | "speaking" | "unsupported";

export default function IntroVoice() {
  const [state, setState] = useState<SpeechState>("idle");
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setState("unsupported");
    }
  }, []);

  const playIntro = () => {
    if (!("speechSynthesis" in window)) {
      setState("unsupported");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(SUMMARY);
    utterance.rate = 0.98;
    utterance.pitch = 1.0;
    utterance.onend = () => {
      setState("idle");
      setAvatarSpeaking(false);
    };
    utterance.onerror = () => {
      setState("idle");
      setAvatarSpeaking(false);
    };
    utteranceRef.current = utterance;
    setState("speaking");
    setAvatarSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const stopIntro = () => {
    window.speechSynthesis.cancel();
    setState("idle");
    setAvatarSpeaking(false);
  };

  if (state === "unsupported") return null;

  return (
    <motion.button
      onClick={state === "speaking" ? stopIntro : playIntro}
      whileTap={{ scale: 0.96 }}
      className="glass group flex items-center gap-3 rounded-full px-5 py-3 text-sm font-medium text-white/90 transition-colors hover:border-accent/40"
    >
      <span
        className={`flex h-2.5 w-2.5 rounded-full ${
          state === "speaking" ? "animate-pulse bg-accent" : "bg-white/50"
        }`}
      />
      {state === "speaking" ? "Stop intro" : "▶ Hear the intro"}
    </motion.button>
  );
}
