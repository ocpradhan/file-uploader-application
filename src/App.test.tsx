import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

const MB = 1024 * 1024;

function getFileInput(): HTMLInputElement {
  return document.querySelector('input[type="file"]') as HTMLInputElement;
}

describe("File Uploader App", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should upload a valid file through completion", async () => {
    render(<App />);
    const input = getFileInput();

    const file = new File(["hello world"], "notes.txt", { type: "text/plain" });
    await act(async () => {
      fireEvent.change(input, { target: { files: [file] } });
      await vi.advanceTimersByTimeAsync(1500);
    });

    const card = screen.getByRole("article", {
      name: /upload item notes\.txt/i,
    });
    expect(within(card).getByText(/success/i)).toBeInTheDocument();
  });

  it("should mark a file containing 'fail' as failed on chunk 2 and allows retrying", async () => {
    render(<App />);
    const input = getFileInput();

    const failFile = new File([new Uint8Array(6 * MB)], "fail-upload.bin");
    fireEvent.change(input, { target: { files: [failFile] } });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });

    expect(screen.getAllByText(/failed/i).length).toBeGreaterThan(0);

    expect(
      screen.getAllByText(/failed to upload fail-upload\.bin/i).length,
    ).toBeGreaterThan(0);

    const actionsButton = screen.getByRole("button", {
      name: /actions for fail-upload\.bin/i,
    });
    fireEvent.click(actionsButton);

    const retryOption = await screen.findByRole("menuitem", { name: /retry/i });
    fireEvent.click(retryOption);

    expect(screen.getAllByText(/uploading/i).length).toBeGreaterThan(0);
  });

  it("should reject files larger than 100 MB", async () => {
    render(<App />);
    const input = getFileInput();

    const oversizedFile = new File(["x"], "huge-video.mp4", {
      type: "video/mp4",
    });
    Object.defineProperty(oversizedFile, "size", { value: 101 * MB });

    await act(async () => {
      fireEvent.change(input, { target: { files: [oversizedFile] } });
    });

    expect(screen.getByText("huge-video.mp4")).toBeInTheDocument();
    expect(screen.getAllByText(/rejected/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/100 MB/i).length).toBeGreaterThan(0);

    expect(
      screen.getAllByText(
        /file huge-video\.mp4 exceeds the maximum allowed size of 100 MB/i,
      ).length,
    ).toBeGreaterThan(0);
  });

  it("should cancel an in-flight upload and prevents completion", async () => {
    render(<App />);
    const input = getFileInput();

    const largeFile = new File([new Uint8Array(12 * MB)], "video-clip.mp4");
    fireEvent.change(input, { target: { files: [largeFile] } });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(250);
    });

    const actionsButton = screen.getByRole("button", {
      name: /actions for video-clip\.mp4/i,
    });
    fireEvent.click(actionsButton);

    const cancelOption = await screen.findByRole("menuitem", {
      name: /cancel/i,
    });
    fireEvent.click(cancelOption);

    expect(screen.getAllByText(/cancelled/i).length).toBeGreaterThan(0);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });

    expect(
      screen.queryByText(/uploaded video-clip\.mp4/i),
    ).not.toBeInTheDocument();
  });

  it("should cancel one in-flight upload while allowing a concurrent upload to complete", async () => {
    render(<App />);
    const input = getFileInput();

    const quickFile = new File(["quick content"], "quick.txt", {
      type: "text/plain",
    });
    const slowFile = new File([new Uint8Array(50 * MB)], "slow-video.mp4");

    await act(async () => {
      fireEvent.change(input, { target: { files: [quickFile, slowFile] } });
      await vi.advanceTimersByTimeAsync(300);
    });

    const cancelSlowButton = screen.getByRole("button", {
      name: /actions for slow-video\.mp4/i,
    });
    await act(async () => {
      fireEvent.click(cancelSlowButton);
    });

    const cancelOption = await screen.findByRole("menuitem", {
      name: /cancel/i,
    });
    await act(async () => {
      fireEvent.click(cancelOption);
      await vi.advanceTimersByTimeAsync(2000);
    });

    const quickCard = screen.getByRole("article", {
      name: /upload item quick\.txt/i,
    });
    const slowCard = screen.getByRole("article", {
      name: /upload item slow-video\.mp4/i,
    });

    expect(within(quickCard).getByText(/success/i)).toBeInTheDocument();
    expect(within(slowCard).getAllByText(/cancelled/i).length).toBeGreaterThan(
      0,
    );
    expect(within(slowCard).queryByText(/success/i)).not.toBeInTheDocument();
  });

  it("should allow adding another file while an upload is already in progress", async () => {
    render(<App />);
    const input = getFileInput();

    const firstFile = new File([new Uint8Array(12 * MB)], "first-large.bin");
    await act(async () => {
      fireEvent.change(input, { target: { files: [firstFile] } });
      await vi.advanceTimersByTimeAsync(200);
    });

    expect(screen.getByText("first-large.bin")).toBeInTheDocument();

    const secondFile = new File(["second file"], "second.txt", {
      type: "text/plain",
    });
    await act(async () => {
      fireEvent.change(input, { target: { files: [secondFile] } });
      await vi.advanceTimersByTimeAsync(1500);
    });

    expect(screen.getByText("first-large.bin")).toBeInTheDocument();
    const secondCard = screen.getByRole("article", {
      name: /upload item second\.txt/i,
    });
    expect(within(secondCard).getByText(/success/i)).toBeInTheDocument();
  });

  it("should filter uploads by status and restores all items", async () => {
    render(<App />);
    const input = getFileInput();

    const okFile = new File(["ok"], "ok-doc.pdf");
    const failFile = new File([new Uint8Array(6 * MB)], "fail-doc.bin");
    fireEvent.change(input, { target: { files: [okFile, failFile] } });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });

    const failedFilterButton = screen.getByRole("button", {
      name: /failed/i,
    });
    fireEvent.click(failedFilterButton);

    expect(screen.getByText("fail-doc.bin")).toBeInTheDocument();
    expect(screen.queryByText("ok-doc.pdf")).not.toBeInTheDocument();

    fireEvent.click(failedFilterButton);

    expect(screen.getByText("fail-doc.bin")).toBeInTheDocument();
    expect(screen.getByText("ok-doc.pdf")).toBeInTheDocument();
  });
});
