import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

describe("File Uploader App", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("uploads a valid file through completion", async () => {
    render(<App />);
    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;

    const file = new File(["hello world"], "notes.txt", { type: "text/plain" });
    fireEvent.change(input, { target: { files: [file] } });

    expect(screen.getByText("notes.txt")).toBeInTheDocument();

    await act(async () => {
      await vi.runAllTimersAsync();
    });

    expect(screen.getAllByText(/success/i).length).toBeGreaterThan(0);
  });

  it("marks a file containing 'fail' as failed on chunk 2 and allows retrying", async () => {
    render(<App />);
    const input = document.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;

    // Needs > 5 MB so chunkIndex === 1 exists and triggers simulateChunkUpload failure
    const failFile = new File(
      [new Uint8Array(6 * 1024 * 1024)],
      "fail-upload.bin",
    );
    fireEvent.change(input, { target: { files: [failFile] } });

    // Advance enough for chunk 0 and chunk 1 timers (~1s total)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });

    expect(screen.getAllByText(/failed/i).length).toBeGreaterThan(0);

    const actionsButton = screen.getByRole("button", {
      name: /actions for fail-upload\.bin/i,
    });
    fireEvent.click(actionsButton);

    const retryOption = await screen.findByRole("menuitem", { name: /retry/i });
    fireEvent.click(retryOption);

    expect(screen.getAllByText(/uploading/i).length).toBeGreaterThan(0);
  });
});
