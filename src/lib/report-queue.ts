// Offline-first report queue: IndexedDB storage + sync engine. Browser only.
import { ApiError, api } from "./api";
import { requestHaptic } from "./haptics";
import type { ReportCategory } from "./api-types";
import { photoErrorKey } from "./photo";
import type { PhotoMessageKey } from "./ui-messages";
import { applySyncResult, MAX_BATCH, type QueuedOp } from "./sync-logic";

export type { QueuedOp };
export interface StoredReceipt { receipt: string; operation_id: string; category: ReportCategory; pu_id: string; created_at: string; delete_code?: string; deleted?: boolean }

const DB_NAME = "civicsphere";
const OPS = "ops";
const RECEIPTS = "receipts";
const PHOTOS = "photos";
export interface StoredPhoto { id: string; operation_id: string; receipt?: string; blob: Blob }
const CLIENT_KEY = "civicsphere.client_id";

let dbPromise: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 2);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains(OPS)) d.createObjectStore(OPS, { keyPath: "operation_id" });
      if (!d.objectStoreNames.contains(RECEIPTS)) d.createObjectStore(RECEIPTS, { keyPath: "receipt" });
      if (!d.objectStoreNames.contains(PHOTOS)) d.createObjectStore(PHOTOS, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).catch((error: unknown) => { dbPromise = null; throw error; });
  return dbPromise;
}

async function tx<T>(store: string, mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => resolve(r ? r.result : undefined);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export const listOps = async () => ((await tx<QueuedOp[]>(OPS, "readonly", (s) => s.getAll())) ?? []).sort((a, b) => a.client_timestamp.localeCompare(b.client_timestamp));
export const listReceipts = async () => ((await tx<StoredReceipt[]>(RECEIPTS, "readonly", (s) => s.getAll())) ?? []).sort((a, b) => b.created_at.localeCompare(a.created_at));

const listPhotos = async () => (await tx<StoredPhoto[]>(PHOTOS, "readonly", (s) => s.getAll())) ?? [];
async function deletePhotosWhere(match: (p: StoredPhoto) => boolean) {
  const photos = await listPhotos();
  await tx(PHOTOS, "readwrite", (s) => { for (const p of photos) if (match(p)) s.delete(p.id); });
}

export function getClientId(): string {
  let id = localStorage.getItem(CLIENT_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CLIENT_KEY, id);
  }
  return id;
}

// --- change notifications -------------------------------------------------
export interface QueueSnapshot { photosWaiting: number; photoMessage: PhotoMessageKey | null; ops: QueuedOp[]; receipts: StoredReceipt[]; syncing: boolean; lastError: boolean; ready: boolean; storageError: boolean }
let snapshot: QueueSnapshot = { photosWaiting: 0, photoMessage: null, ops: [], receipts: [], syncing: false, lastError: false, ready: false, storageError: false };
const subs = new Set<() => void>();
export const subscribeQueue = (fn: () => void) => (subs.add(fn), () => void subs.delete(fn));
export const getQueueSnapshot = () => snapshot;
const SERVER_SNAPSHOT: QueueSnapshot = snapshot;
export const getServerSnapshot = () => SERVER_SNAPSHOT;
async function refresh(patch: Partial<QueueSnapshot> = {}) {
  const [ops, receipts, photos] = await Promise.all([listOps(), listReceipts(), listPhotos()]);
  snapshot = { ...snapshot, ...patch, ops, receipts, photosWaiting: photos.length, ready: true, storageError: false };
  subs.forEach((f) => f());
}
function setFlags(patch: Partial<QueueSnapshot>) {
  snapshot = { ...snapshot, ...patch };
  subs.forEach((f) => f());
}

export async function loadSavedReports() {
  try { await refresh(); }
  catch { setFlags({ ready: true, storageError: true }); }
}

// --- public actions ---------------------------------------------------------
export async function enqueueReport(input: { pu_id: string; category: ReportCategory; description: string; has_photo_evidence: boolean }, photos: Blob[] = []) {
  const op: QueuedOp = {
    operation_id: crypto.randomUUID(),
    ...input,
    severity_hint: null,
    client_timestamp: new Date().toISOString(),
    state: "pending",
  };
  const d = await db();
  await new Promise<void>((resolve, reject) => { // report and its photos saved together before any network call
    const t = d.transaction([OPS, PHOTOS], "readwrite");
    t.objectStore(OPS).put(op);
    for (const blob of photos) t.objectStore(PHOTOS).put({ id: crypto.randomUUID(), operation_id: op.operation_id, blob } satisfies StoredPhoto);
    t.oncomplete = () => resolve(); t.onerror = () => reject(t.error); t.onabort = () => reject(t.error);
  });
  await refresh();
  void syncNow();
  return op;
}

export async function discardOp(id: string) {
  await tx(OPS, "readwrite", (s) => s.delete(id));
  await deletePhotosWhere((p) => p.operation_id === id);
  await refresh();
}

/** Only mark a receipt deleted after the server confirms success. Keep its codes. */
export async function deleteStoredReport(receipt: StoredReceipt, deleteCode: string) {
  if (!deleteCode.trim()) throw new Error("Delete code required");
  const result = await api.deleteReport({ receipt: receipt.receipt, delete_code: deleteCode.trim() });
  if (result?.deleted === false || (result?.status && !["deleted", "already_deleted", "ok", "success"].includes(result.status))) {
    throw new Error("Report deletion was not confirmed");
  }
  await tx(RECEIPTS, "readwrite", (s) => s.put({ ...receipt, delete_code: deleteCode.trim(), deleted: true } satisfies StoredReceipt));
  await deletePhotosWhere((p) => p.receipt === receipt.receipt || p.operation_id === receipt.operation_id);
  await refresh();
  requestHaptic("success");
}

let inFlight: Promise<void> | null = null;
export function syncNow(): Promise<void> {
  inFlight ??= doSync().catch(() => setFlags({ syncing: false, lastError: true, ready: true, storageError: true })).finally(() => (inFlight = null));
  return inFlight;
}

async function doSync() {
  const pending = (await listOps()).filter((o) => o.state === "pending");
  if (!pending.length) { await uploadPhotos(); return refresh({ lastError: false }); }
  if (typeof navigator !== "undefined" && !navigator.onLine) return refresh();
  setFlags({ syncing: true });
  try {
    for (let i = 0; i < pending.length; i += MAX_BATCH) {
      const batch = pending.slice(i, i + MAX_BATCH);
      const operations = batch.map(({ state: _s, reject_reason: _r, ...op }) => op);
      const res = await api.sync({ client_id: getClientId(), operations });
      const out = applySyncResult(batch, res);
      const byId = new Map(batch.map((o) => [o.operation_id, o]));
      const d = await db();
      await new Promise<void>((resolve, reject) => {
        const t = d.transaction([OPS, RECEIPTS, PHOTOS], "readwrite");
        const photoStore = t.objectStore(PHOTOS);
        const allPhotos = photoStore.getAll();
        allPhotos.onsuccess = () => {
          for (const p of allPhotos.result as StoredPhoto[]) {
            const r = out.receipts.find((x) => x.operation_id === p.operation_id);
            if (r && !p.receipt) photoStore.put({ ...p, receipt: r.receipt });
          }
        };
        const ops = t.objectStore(OPS);
        const rec = t.objectStore(RECEIPTS);
        for (const r of out.receipts) {
          const o = byId.get(r.operation_id);
          const existing = rec.get(r.receipt);
          existing.onsuccess = () => {
            const prior = existing.result as StoredReceipt | undefined;
            rec.put({ ...prior, receipt: r.receipt, operation_id: r.operation_id, category: o?.category ?? "information_gap", pu_id: o?.pu_id ?? "", created_at: prior?.created_at ?? new Date().toISOString(), ...(r.delete_code ? { delete_code: r.delete_code } : {}) } satisfies StoredReceipt);
          };
        }
        for (const id of out.remove) ops.delete(id);
        for (const r of out.rejected) {
          const o = byId.get(r.operation_id);
          if (o) ops.put({ ...o, state: "rejected", reject_reason: r.reason });
        }
        t.oncomplete = () => resolve();
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      });
      if (out.receipts.length > 0) requestHaptic("receipt");
    }
    await uploadPhotos();
    await refresh({ syncing: false, lastError: false });
  } catch (error) {
    if (!(error instanceof ApiError)) requestHaptic("error");
    await refresh({ syncing: false, lastError: true });
  }
}

/** Uploads saved photos whose report has a receipt and delete code; removes each Blob once done. */
async function uploadPhotos() {
  if (typeof navigator !== "undefined" && !navigator.onLine) return;
  const photos = (await listPhotos()).filter((p) => p.receipt);
  if (!photos.length) return;
  const receipts = new Map((await listReceipts()).map((r) => [r.receipt, r]));
  let message: PhotoMessageKey | null = null;
  for (const p of photos) {
    const rec = receipts.get(p.receipt!);
    if (!rec?.delete_code || rec.deleted) { await tx(PHOTOS, "readwrite", (s) => s.delete(p.id)); continue; }
    try {
      await api.reportPhoto(rec.receipt, rec.delete_code, p.blob);
      message ??= "photoAdded";
      await tx(PHOTOS, "readwrite", (s) => s.delete(p.id));
    } catch (error) {
      const key = photoErrorKey(error);
      if (key === null) break; // offline again: keep for the next sync
      message = key;
      await tx(PHOTOS, "readwrite", (s) => s.delete(p.id));
    }
  }
  if (message) requestHaptic(message === "photoAdded" ? "success" : "error");
  await refresh({ photoMessage: message });
}

/** Start background sync: on open, on "online", and every 30s while pending. */
let started = false;
export function startSyncLoop() {
  if (started || typeof window === "undefined" || !("indexedDB" in window)) return;
  started = true;
  void loadSavedReports().then(async () => { if (!snapshot.storageError) await syncNow(); });
  window.addEventListener("online", () => void syncNow());
  window.setInterval(() => {
    if (snapshot.ops.some((o) => o.state === "pending") || snapshot.photosWaiting > 0) void syncNow();
  }, 30_000);
}
