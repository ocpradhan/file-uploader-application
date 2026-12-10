import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast } from "@/components/ui/toast";
import { createBatchNotifier } from "./upload-notifier";

vi.mock("@/components/ui/toast", () => ({
  toast: {
    add: vi.fn(),
  },
}));

describe("createBatchNotifier", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should flush a single success notification after the debounce delay", () => {
    const notifier = createBatchNotifier(250);
    notifier.notify({ type: "success", fileName: "report.pdf" });

    expect(toast.add).not.toHaveBeenCalled();

    vi.advanceTimersByTime(250);

    expect(toast.add).toHaveBeenCalledTimes(1);
    expect(toast.add).toHaveBeenCalledWith({
      type: "success",
      title: "Upload complete",
      description: "File report.pdf uploaded successfully!",
    });
  });

  it("should batch multiple successes into a single summary toast", () => {
    const notifier = createBatchNotifier(200);
    notifier.notify({ type: "success", fileName: "a.png" });
    notifier.notify({ type: "success", fileName: "b.png" });

    vi.advanceTimersByTime(200);

    expect(toast.add).toHaveBeenCalledTimes(1);
    expect(toast.add).toHaveBeenCalledWith({
      type: "success",
      title: "Uploads complete",
      description: "2 files uploaded successfully!",
    });
  });

  it("should format single error and invalid notifications with details", () => {
    const notifier = createBatchNotifier(100);

    notifier.notify({
      type: "error",
      fileName: "broken.zip",
      errorMessage: "Simulated network error",
    });
    vi.advanceTimersByTime(100);

    expect(toast.add).toHaveBeenLastCalledWith({
      type: "error",
      title: "Upload failed",
      description: "Failed to upload broken.zip: Simulated network error",
    });

    notifier.notify({
      type: "invalid",
      fileName: "huge.mp4",
      reason: "exceeds the maximum allowed size of 100 MB.",
    });
    vi.advanceTimersByTime(100);

    expect(toast.add).toHaveBeenLastCalledWith({
      type: "error",
      title: "Invalid file",
      description: "File huge.mp4 exceeds the maximum allowed size of 100 MB.",
    });
  });

  it("should prioritize issues over successes in the same batch", () => {
    const notifier = createBatchNotifier(150);
    notifier.notify({ type: "success", fileName: "ok.txt" });
    notifier.notify({
      type: "error",
      fileName: "fail.bin",
      errorMessage: "Chunk failed",
    });

    vi.advanceTimersByTime(150);

    expect(toast.add).toHaveBeenCalledTimes(1);
    expect(toast.add).toHaveBeenCalledWith({
      type: "error",
      title: "Upload failed",
      description: "Failed to upload fail.bin: Chunk failed",
    });
  });

  it("should cancel pending notifications on dispose", () => {
    const notifier = createBatchNotifier(250);
    notifier.notify({ type: "success", fileName: "late.pdf" });
    notifier.dispose();

    vi.advanceTimersByTime(500);

    expect(toast.add).not.toHaveBeenCalled();
  });
});
