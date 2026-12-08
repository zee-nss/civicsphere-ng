import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const input = { pu_id: "SIM-00001", category: "queue_management" as const, description: "Long queue", has_photo_evidence: false };
const response = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("offline report storage and deletion", () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
    vi.stubGlobal("indexedDB", new IDBFactory());
    Object.defineProperty(navigator, "onLine", { configurable: true, value: false });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("persists a UUID operation before any network call and keeps it offline", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const queue = await import("@/lib/report-queue");
    const op = await queue.enqueueReport(input);
    await queue.syncNow();
    expect(op.operation_id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    expect(await queue.listOps()).toEqual([op]);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.resetModules();
    const reopened = await import("@/lib/report-queue");
    expect(await reopened.listOps()).toEqual([op]);
  });

  it("reports inaccessible device storage and lets a later retry recover", async () => {
    vi.stubGlobal("indexedDB", { open: () => { throw new Error("Storage unavailable"); } });
    const queue = await import("@/lib/report-queue");
    await queue.loadSavedReports();
    expect(queue.getQueueSnapshot()).toMatchObject({ ready: true, storageError: true });
    vi.stubGlobal("indexedDB", new IDBFactory());
    await queue.loadSavedReports();
    expect(queue.getQueueSnapshot()).toMatchObject({ ready: true, storageError: false, ops: [], receipts: [] });
  });

  it("sends saved operations with a persistent client ID and stores both codes", async () => {
    const queue = await import("@/lib/report-queue");
    const op = await queue.enqueueReport(input);
    await queue.syncNow();
    const fetchMock = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      expect(await queue.listOps()).toEqual([op]);
      const body = JSON.parse(String(init?.body));
      expect(body.operations[0].operation_id).toBe(op.operation_id);
      expect(body.operations[0]).not.toHaveProperty("state");
      expect(body.client_id).toBe(queue.getClientId());
      return response({ accepted: [op.operation_id], duplicates: [], rejected: [], receipts: { [op.operation_id]: "RCPT-123" }, delete_codes: { [op.operation_id]: "DEL-1234" } });
    });
    vi.stubGlobal("fetch", fetchMock);
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
    await queue.syncNow();
    expect(await queue.listOps()).toEqual([]);
    expect(await queue.listReceipts()).toEqual([expect.objectContaining({ receipt: "RCPT-123", delete_code: "DEL-1234" })]);
    const id = queue.getClientId();
    vi.resetModules();
    const reopened = await import("@/lib/report-queue");
    expect(reopened.getClientId()).toBe(id);
    expect((await reopened.listReceipts())[0]?.delete_code).toBe("DEL-1234");
  });

  it("retains pending reports when the network fails", async () => {
    const queue = await import("@/lib/report-queue");
    const op = await queue.enqueueReport(input);
    await queue.syncNow();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    Object.defineProperty(navigator, "onLine", { configurable: true, value: true });
    await queue.syncNow();
    expect(await queue.listOps()).toEqual([op]);
  });

  it("sends both codes to the deletion endpoint and only marks deleted on success", async () => {
    const queue = await import("@/lib/report-queue");
    const receipt = { receipt: "RCPT-123", delete_code: "DEL-1234", operation_id: "a", category: input.category, pu_id: input.pu_id, created_at: "2026-12-08T19:27:00Z" };
    const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>().mockResolvedValue(response({ status: "deleted" }));
    vi.stubGlobal("fetch", fetchMock);
    await queue.deleteStoredReport(receipt, receipt.delete_code);
    const call = fetchMock.mock.calls[0];
    expect(String(call?.[0])).toContain("/v1/report/delete");
    expect(call?.[1]).toMatchObject({ method: "POST", body: JSON.stringify({ receipt: "RCPT-123", delete_code: "DEL-1234" }) });
    expect((await queue.listReceipts())[0]).toMatchObject({ ...receipt, deleted: true });
    fetchMock.mockResolvedValue(response({ detail: "wrong code" }, 403));
    await expect(queue.deleteStoredReport({ ...receipt, receipt: "RCPT-456" }, receipt.delete_code)).rejects.toThrow();
    expect((await queue.listReceipts()).some((r) => r.receipt === "RCPT-456")).toBe(false);
  });
});