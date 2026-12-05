// Pure rules for applying a /v1/sync response to the local queue.
import type { SyncResponse } from "./api-types";

export interface QueuedOp {
  operation_id: string;
  pu_id: string;
  category: import("./api-types").ReportCategory;
  description: string;
  severity_hint: number | null;
  has_photo_evidence: boolean;
  client_timestamp: string;
  /** local-only fields */
  state: "pending" | "rejected";
  reject_reason?: string;
}

export interface SyncOutcome {
  /** ids to delete from the queue (accepted or duplicate) */
  remove: string[];
  /** ops to keep but mark rejected (data is never dropped) */
  rejected: { operation_id: string; reason: string }[];
  /** receipt codes to store, keyed by operation id */
  receipts: { operation_id: string; receipt: string }[];
}

export function applySyncResult(sent: QueuedOp[], res: SyncResponse): SyncOutcome {
  const sentIds = new Set(sent.map((o) => o.operation_id));
  const remove = [...new Set([...(res.accepted ?? []), ...(res.duplicates ?? [])])].filter((id) => sentIds.has(id));
  const rejected = (res.rejected ?? []).filter((r) => sentIds.has(r.operation_id));
  const receipts = Object.entries(res.receipts ?? {})
    .filter(([, code]) => typeof code === "string" && code.length > 0)
    .map(([operation_id, receipt]) => ({ operation_id, receipt }));
  return { remove, rejected, receipts };
}

export const MAX_BATCH = 100;
