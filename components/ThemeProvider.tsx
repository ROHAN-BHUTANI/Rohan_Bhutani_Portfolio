"use client";
import { createContext, useCallback, useContext, useSyncExternalStore } from "react";

export type Theme = "dawn" | "day" | "night";
export const THEMES: Theme[] = ["dawn", "day", "night"];

const Ctx = createContext<{ theme: Theme; setTheme: (t: Theme) => void }>({
  theme: "day",
  setTheme: () => {},
});
export const useTheme = () => useContext(Ctx);

// Runs before first paint (see layout.tsx): saved choice, else time of day.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');if(t!=='dawn'&&t!=='day'&&t!=='night'){var h=new Date().getHours();t=(h>=5&&h<8)||(h>=17&&h<19)?'dawn':h>=8&&h<17?'day':'night'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='day'}})()`;

const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};
const read = (): Theme => {
  const t = document.documentElement.dataset.theme as Theme | undefined;
  return t && THEMES.includes(t) ? t : "day";
};

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  // The html data-theme attribute (set before paint) is the single source of truth.
  const theme = useSyncExternalStore(subscribe, read, () => "day" as Theme);

  const setTheme = useCallback((t: Theme) => {
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("theme", t);
    } catch {}
  }, []);

  return <Ctx.Provider value={{ theme, setTheme }}>{children}</Ctx.Provider>;
}
