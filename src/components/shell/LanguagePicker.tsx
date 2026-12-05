import { useEffect, useRef } from "react";
import { Check, X } from "lucide-react";
import { LANGUAGES } from "@/lib/i18n";
import { useAppSettings } from "@/lib/app-settings";
import logoFull from "@/assets/civicsphere-logo-full.png.asset.json";

export function LanguagePicker({ firstLaunch, onClose }: { firstLaunch: boolean; onClose: () => void }) {
  const { lang, setLang, t } = useAppSettings();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="lang-title"
      onCancel={(e) => {
        if (firstLaunch) e.preventDefault();
        else onClose();
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-background p-0 text-foreground backdrop:bg-foreground/40 sm:m-auto sm:h-auto sm:max-w-md sm:rounded-2xl sm:border-2 sm:border-border"
    >
      <div className="flex min-h-full flex-col gap-6 p-6">
        {!firstLaunch && (
          <button type="button" onClick={onClose} aria-label={t("close")} className="tap-target ml-auto rounded-full">
            <X aria-hidden className="size-6" />
          </button>
        )}
        {firstLaunch && (
          <img src={logoFull.url} alt="CivicSphere NG" className="mx-auto mt-4 w-48" fetchPriority="high" width={834} height={662} />
        )}
        <div>
          <h2 id="lang-title" className="text-2xl font-bold">{t("chooseLanguage")}</h2>
          <p className="mt-1 text-muted-foreground">{t("chooseLanguageHint")}</p>
        </div>
        <ul className="grid gap-3">
          {LANGUAGES.map((l) => {
            const selected = l.code === lang && !firstLaunch;
            return (
              <li key={l.code}>
                <button
                  type="button"
                  lang={l.code}
                  aria-pressed={selected}
                  onClick={() => {
                    setLang(l.code);
                    onClose();
                  }}
                  className="flex min-h-16 w-full items-center justify-between rounded-xl border-2 border-border bg-card px-5 text-left text-xl font-semibold hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  <span>{l.native}</span>
                  {selected && <Check aria-hidden className="size-6" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </dialog>
  );
}
