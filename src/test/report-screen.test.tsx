import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { translate } from "@/lib/i18n";
import { ReportScreen } from "@/components/report/ReportScreen";

const state = vi.hoisted(() => ({ unit: "SIM-00001", enqueue: vi.fn().mockResolvedValue({}) }));
vi.mock("@/lib/app-settings", () => ({ useAppSettings: () => ({ selectedUnitId: state.unit, t: (key: Parameters<typeof translate>[1]) => translate("en", key) }) }));
vi.mock("@/hooks/use-report-queue", () => ({ useReportQueue: () => ({ ops: [], receipts: [], syncing: false, lastError: false }) }));
vi.mock("@/lib/report-queue", () => ({ enqueueReport: state.enqueue, discardOp: vi.fn(), syncNow: vi.fn() }));
vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span> }));

function submit(description: string) {
  fireEvent.change(screen.getByLabelText("What happened?"), { target: { value: "queue_management" } });
  fireEvent.change(screen.getByLabelText("Short description"), { target: { value: description } });
  const form = screen.getByRole("button", { name: "Save and send report" }).closest("form");
  if (!form) throw new Error("Missing report form");
  fireEvent.submit(form);
}

describe("report submission rules", () => {
  beforeEach(() => { state.unit = "SIM-00001"; state.enqueue.mockClear(); });
  afterEach(cleanup);
  it("requires the active unit", () => {
    state.unit = "";
    render(<ReportScreen />);
    submit("Long queue");
    expect(state.enqueue).not.toHaveBeenCalled();
  });
  it("accepts 1000 characters without collecting identity", async () => {
    render(<ReportScreen />);
    submit("x".repeat(1000));
    await waitFor(() => expect(state.enqueue).toHaveBeenCalledWith({ pu_id: "SIM-00001", category: "queue_management", description: "x".repeat(1000), has_photo_evidence: false }));
  });
  it("rejects descriptions over 1000 characters", () => {
    render(<ReportScreen />);
    submit("x".repeat(1001));
    expect(state.enqueue).not.toHaveBeenCalled();
  });
});