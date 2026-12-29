import { useSyncExternalStore } from "react";
import { stage } from "./stage";

const subscribe = (cb: () => void) => {
  window.addEventListener("stage", cb);
  return () => window.removeEventListener("stage", cb);
};
/** True once the opening curtain has been pulled away (false on the server). */
export const useCurtainOpen = () => useSyncExternalStore(subscribe, () => stage.open, () => false);
