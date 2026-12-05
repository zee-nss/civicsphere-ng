import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, Loader2, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import { useAppSettings } from "@/lib/app-settings";
import { useReportQueue } from "@/hooks/use-report-queue";
import type { StoredReceipt } from "@/lib/report-queue";
import type { MessageKey } from "@/lib/i18n";
import { catKey } from "./ReportScreen";

const STEPS = ["received", "under_review", "handled"] as const;

function ReceiptRow({ r }: { r: StoredReceipt }) {
  const { t } = useAppSettings();
  const q = useQuery({ queryKey: ["receipt", r.receipt], queryFn: () => api.receipt(r.receipt), retry: 1 });
  const idx = q.data ? STEPS.indexOf(q.data.status) : -1;
  return (
    <li className="space-y-3 rounded-2xl border-2 border-border bg-card p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <div className="min-w-0">
          <h2 className="truncate font-mono text-lg font-bold">{r.receipt}</h2>
          <p className="text-sm text-muted-foreground">{t(catKey(q.data?.category ?? r.category))} · {r.pu_id}</p>
        </div>
        <button type="button" onClick={() => void q.refetch()} aria-label={`${t("refresh")} ${r.receipt}`} className="tap-target rounded-full">
          <RefreshCw aria-hidden className={`size-5 ${q.isFetching ? "animate-spin" : ""}`} />
        </button>
      </div>
      {q.isPending && <p className="flex items-center gap-2"><Loader2 aria-hidden className="size-5 animate-spin" />{t("loading")}</p>}
      {q.isError && <p className="text-muted-foreground">{t("statusUnknown")}</p>}
      {q.data && (
        <>
          <p className="sr-only">{t(`status_${q.data.status}` as MessageKey)}</p>
          <ol className="grid grid-cols-3 gap-2" aria-hidden>
            {STEPS.map((s, i) => {
              const done = i <= idx;
              return (
                <li key={s} className="space-y-1 text-center">
                  <div className={`h-2 rounded-full ${done ? "bg-primary" : "bg-border"}`} />
                  <p className={`flex items-center justify-center gap-1 text-sm ${i === idx ? "font-bold text-primary" : done ? "text-foreground" : "text-muted-foreground"}`}>
                    {done && <Check className="size-4" />}{t(`status_${s}` as MessageKey)}
                  </p>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </li>
  );
}

export function ReceiptsScreen() {
  const { t } = useAppSettings();
  const { receipts } = useReportQueue();
  return (
    <section aria-labelledby="page-title" className="space-y-6">
      <Link to="/report" className="tap-target gap-2 rounded-lg font-semibold text-primary"><ArrowLeft aria-hidden className="size-5" />{t("backToReport")}</Link>
      <div>
        <h1 id="page-title" className="text-3xl font-bold tracking-tight">{t("receiptsTitle")}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{t("receiptsIntro")}</p>
      </div>
      {receipts.length === 0 ? <p className="text-muted-foreground">{t("noReceipts")}</p> : (
        <ul className="space-y-3">{receipts.map((r) => <ReceiptRow key={r.receipt} r={r} />)}</ul>
      )}
    </section>
  );
}
