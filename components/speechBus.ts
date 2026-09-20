"use client";

// A minimal external store (no extra deps) so IntroVoice and AvatarModel
// can share "is the intro currently speaking" without prop drilling or
// a full context provider.

type Listener = (speaking: boolean) => void;

let speaking = false;
const listeners = new Set<Listener>();

export function setSpeaking(value: boolean) {
  speaking = value;
  listeners.forEach((l) => l(value));
}

export function getSpeaking() {
  return speaking;
}

export function subscribeSpeaking(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
