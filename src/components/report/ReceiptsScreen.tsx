import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useAppSettings } from "@/lib/app-settings";
import { useReportQueue } from "@/hooks/use-report-queue";
import { ReceiptRow } from "./ReceiptRow";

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
