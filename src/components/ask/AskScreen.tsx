import { useId, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { History, Loader2, MapPin, Send } from "lucide-react";
import { api } from "@/lib/api";
import type { AskResponse } from "@/lib/api-types";
import { useAppSettings } from "@/lib/app-settings";
import type { MessageKey } from "@/lib/i18n";
import { AnswerCard } from "./AnswerCard";

const STARTERS: MessageKey[] = ["starter1", "starter2", "starter3", "starter4", "starter5"];
const MAX_RECENT = 5;

// Memory only: survives tab switches, cleared on reload.
let recentStore: string[] = [];

export function AskScreen() {
  const { t, lang, selectedUnitId } = useAppSettings();
  const inputId = useId();
  const [text, setText] = useState("");
  const [recent, setRecent] = useState<string[]>(recentStore);
  const [result, setResult] = useState<AskResponse | null>(null);

  const ask = useMutation({
    mutationFn: (q: string) => api.ask({ text: q, language: lang, ...(selectedUnitId ? { pu_id: selectedUnitId } : {}) }),
    onSuccess: (res) => setResult(res),
  });

  const submit = (q: string) => {
    const question = q.trim();
    if (!question || ask.isPending) return;
    setText(question);
    recentStore = [question, ...recentStore.filter((r) => r !== question)].slice(0, MAX_RECENT);
    setRecent(recentStore);
    setResult(null);
    ask.mutate(question);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(text);
  };

  return (
    <section aria-labelledby="page-title" className="space-y-6">
      <div>
        <h1 id="page-title" className="text-3xl font-bold tracking-tight">{t("askTitle")}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{t("askIntro")}</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <label htmlFor={inputId} className="block text-lg font-semibold">{t("askLabel")}</label>
        <textarea
          id={inputId}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit(text);
            }
          }}
          rows={3}
          maxLength={500}
          placeholder={t("askPlaceholder")}
          className="block w-full resize-y rounded-xl border-2 border-input bg-background p-4 text-xl placeholder:text-muted-foreground focus-visible:border-primary"
        />
        {selectedUnitId && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin aria-hidden className="size-4" /> {t("askUnitNote")}: <strong>{selectedUnitId}</strong>
          </p>
        )}
        <button
          type="submit"
          disabled={!text.trim() || ask.isPending}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-lg font-bold text-primary-foreground disabled:opacity-60 sm:w-auto"
        >
          {ask.isPending ? <Loader2 aria-hidden className="size-6 animate-spin" /> : <Send aria-hidden className="size-6" />}
          {ask.isPending ? t("askSending") : t("askSend")}
        </button>
      </form>

      <div>
        <h2 className="mb-2 font-semibold">{t("askStarters")}</h2>
        <ul className="flex flex-wrap gap-2">
          {STARTERS.map((k) => (
            <li key={k}>
              <button
                type="button"
                onClick={() => submit(t(k))}
                disabled={ask.isPending}
                className="min-h-12 rounded-full border-2 border-primary bg-secondary px-4 text-base font-semibold text-secondary-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-60"
              >
                {t(k)}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div role="status" aria-live="polite" className="sr-only">{ask.isPending ? t("askSending") : ""}</div>

      {ask.isError && !result && (
        <p role="alert" className="rounded-xl border-2 border-danger-border bg-danger p-4 font-semibold text-danger-foreground">{t("askFailed")}</p>
      )}

      {result && <AnswerCard res={result} />}

      {recent.length > 0 && (
        <div>
          <h2 className="mb-2 flex items-center gap-2 font-semibold"><History aria-hidden className="size-5" />{t("recentQuestions")}</h2>
          <ul className="divide-y-2 divide-border rounded-xl border-2 border-border">
            {recent.map((q) => (
              <li key={q}>
                <button type="button" onClick={() => submit(q)} disabled={ask.isPending} className="flex min-h-12 w-full items-center px-4 py-2 text-left hover:bg-muted">
                  <span className="sr-only">{t("askAgain")}: </span>{q}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
