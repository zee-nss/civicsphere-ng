import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReviewerScreen } from "@/components/reviewer/ReviewerScreen";
import { setAdminKey } from "@/lib/api";
import { AppSettingsProvider } from "@/lib/app-settings";
import type { QueueResponse, StoredFlagsResponse, VerifyChainResponse } from "@/lib/api-types";

const OPEN_QUEUE: QueueResponse = {
  open_by_module: { claim: 1, result: 2, observe: 0 },
  items: [{ id: 12, module: "claim", pu_id: "SIM-00001", priority: 0.65, summary: "Voting cancellation claim", status: "open" }],
};
const NO_FLAGS: StoredFlagsResponse = { items: [] };
const CHAIN_OK: VerifyChainResponse = { valid: true, entries_checked: 378, head_hash: "abc123" };

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function installFetch(handler?: (path: string) => Response | undefined) {
  const mock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
    const path = new URL(String(input)).pathname;
    const custom = handler?.(path);
    if (custom) return custom;
    if (path.endsWith("/queue")) return response(OPEN_QUEUE);
    if (path.endsWith("/result/flags")) return response(NO_FLAGS);
    if (path.endsWith("/verify-chain")) return response(CHAIN_OK);
    return response({}, 404);
  });
  vi.stubGlobal("fetch", mock);
  return mock;
}

function renderReviewer() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <AppSettingsProvider>
        <ReviewerScreen />
      </AppSettingsProvider>
    </QueryClientProvider>,
  );
}

function unlock(key = "test-secret") {
  fireEvent.change(screen.getByLabelText("Reviewer key"), { target: { value: key } });
  fireEvent.click(screen.getByRole("button", { name: "Unlock reviewer tools" }));
}

describe("Reviewer screen", () => {
  beforeEach(() => {
    localStorage.clear();
    setAdminKey(null);
  });

  afterEach(() => {
    cleanup();
    setAdminKey(null);
    vi.unstubAllGlobals();
  });

  it("sends the in-memory key as X-API-Key without storing it", async () => {
    const fetchMock = installFetch();
    renderReviewer();
    unlock();

    await screen.findByText("Voting cancellation claim");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    for (const call of fetchMock.mock.calls) {
      const headers = new Headers(call[1]?.headers);
      expect(headers.get("X-API-Key")).toBe("test-secret");
    }
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key) expect(localStorage.getItem(key)).not.toContain("test-secret");
    }
  });

  it("shows a clear reviewer-key message when the server returns 401", async () => {
    installFetch(() => response({ detail: "bad key" }, 401));
    renderReviewer();
    unlock("wrong-key");

    expect(await screen.findByText("The reviewer key was not accepted. Check it and try again.")).toBeVisible();
  });

  it("shows benign explanations for every stored result flag", async () => {
    installFetch((path) => path.endsWith("/result/flags") ? response({
      items: [
        { id: 1, pu_id: "SIM-00001", rule: "turnout_high", score: 0.9, priority: "high", explanation: "Turnout is unusually high.", benign_explanations: ["A competitive local race may increase turnout."] },
        { id: 2, pu_id: "SIM-00002", rule: "votes_exceed_accredited", score: 0.8, priority: "high", explanation: "Votes exceed accredited voters.", benign_explanations: ["A transcription error may explain the difference."] },
      ],
    }) : undefined);
    renderReviewer();
    unlock();

    expect(await screen.findByText("A competitive local race may increase turnout.")).toBeVisible();
    expect(screen.getByText("A transcription error may explain the difference.")).toBeVisible();
    expect(screen.getAllByText("Benign explanations")).toHaveLength(2);
    expect(screen.getByText("Flags are prompts for review, not accusations")).toBeVisible();
  });
});
