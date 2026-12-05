import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { isLang, translate, type Lang, type MessageKey } from "./i18n";

const LANG_KEY = "civicsphere.lang";
const A11Y_KEY = "civicsphere.a11y";

interface SettingsValue {
  lang: Lang;
  hasChosenLang: boolean;
  ready: boolean;
  setLang: (l: Lang) => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  largeText: boolean;
  setLargeText: (v: boolean) => void;
  t: (key: MessageKey) => string;
  /** Polling unit chosen in "My unit" (memory only). */
  selectedUnitId: string | null;
  setSelectedUnitId: (id: string | null) => void;
}

const Ctx = createContext<SettingsValue | null>(null);

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [hasChosenLang, setHasChosen] = useState(true);
  const [ready, setReady] = useState(false);
  const [highContrast, setHC] = useState(false);
  const [largeText, setLT] = useState(false);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LANG_KEY);
      if (isLang(stored)) setLangState(stored);
      else setHasChosen(false);
      const a = JSON.parse(localStorage.getItem(A11Y_KEY) ?? "{}") as { hc?: boolean; lt?: boolean };
      setHC(Boolean(a.hc));
      setLT(Boolean(a.lt));
    } catch {
      setHasChosen(false);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("hc", highContrast);
    root.classList.toggle("lt", largeText);
    root.lang = lang;
    if (ready) {
      try {
        localStorage.setItem(A11Y_KEY, JSON.stringify({ hc: highContrast, lt: largeText }));
      } catch {
        /* storage unavailable */
      }
    }
  }, [highContrast, largeText, lang, ready]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    setHasChosen(true);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value = useMemo<SettingsValue>(
    () => ({
      lang,
      hasChosenLang,
      ready,
      setLang,
      highContrast,
      setHighContrast: setHC,
      largeText,
      setLargeText: setLT,
      t: (key) => translate(lang, key),
      selectedUnitId,
      setSelectedUnitId,
    }),
    [lang, hasChosenLang, ready, setLang, highContrast, largeText, selectedUnitId],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppSettings() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAppSettings must be used inside AppSettingsProvider");
  return v;
}
