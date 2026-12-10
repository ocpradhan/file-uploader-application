import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  UiUploadStatus,
  UploadListItemViewModel,
  UploadSummaryCounts,
} from "./types/upload-ui";
import {
  createFileChunks,
  DEFAULT_CHUNK_SIZE_MB,
  DEFAULT_MAX_FILE_SIZE_MB,
  formatFileSize,
  validateFileSize,
} from "@/utils/file-chunker";
import UploadQueue from "./custom-components/UploadQueue";
import UploadHeader from "./custom-components/UploadHeader";
import StatusSummaryGrid from "./custom-components/StatusSummaryGrid";
import { batchNotifier } from "./utils/upload-notifier";
import { Toaster } from "./components/ui/toast";

interface UploadRuntimeEntry {
  id: string;
  file: File;
  totalChunks: number;
  completedChunks: number;
  runId: number;
  controller: AbortController | null;
}

function createUploadId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function simulateChunkUpload(
  chunkBlob: Blob,
  chunkIndex: number,
  totalChunks: number,
  fileName: string,
  signal: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Upload cancelled", "AbortError"));
      return;
    }

    // Slight duration variance based on chunk size & index while keeping tests/demos snappy
    const sizeMs = Math.min(
      150,
      Math.round((chunkBlob.size / (1024 * 1024)) * 20),
    );
    const delayMs = 220 + ((chunkIndex * 73) % 200) + sizeMs;

    const shouldSimulateFailure =
      fileName.toLowerCase().includes("fail") && chunkIndex === 1;

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Upload cancelled", "AbortError"));
    };

    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);

      if (shouldSimulateFailure) {
        reject(
          new Error(
            `Failed on chunk ${chunkIndex + 1} of ${totalChunks}: simulated network error`,
          ),
        );
        return;
      }

      resolve();
    }, delayMs);

    signal.addEventListener("abort", onAbort, { once: true });
  });
}

function App() {
  const [items, setItems] = useState<UploadListItemViewModel[]>([]);
  const [activeFilter, setActiveFilter] = useState<UiUploadStatus | "all">(
    "all",
  );
  const runtimeMapRef = useRef(new Map<string, UploadRuntimeEntry>());
  const nextRunIdRef = useRef<number>(1);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const counts = useMemo<UploadSummaryCounts>(() => {
    return items.reduce<UploadSummaryCounts>(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      {
        uploading: 0,
        success: 0,
        failed: 0,
        cancelled: 0,
        rejected: 0,
      },
    );
  }, [items]);

  const visibleItems = useMemo(() => {
    if (activeFilter === "all") return items;
    return items.filter((item) => item.status === activeFilter);
  }, [items, activeFilter]);

  const startChunkedUpload = useCallback(
    async (id: string, file: File, runId: number) => {
      const chunks = createFileChunks(file, DEFAULT_CHUNK_SIZE_MB);
      const controller = new AbortController();

      const entry: UploadRuntimeEntry = {
        id,
        file,
        totalChunks: chunks.length,
        completedChunks: 0,
        runId,
        controller,
      };
      runtimeMapRef.current.set(id, entry);

      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "uploading",
                progress: 0,
                message: undefined,
                canCancel: true,
                canRetry: false,
                canRemove: false,
              }
            : item,
        ),
      );

      for (const chunk of chunks) {
        const currentEntry = runtimeMapRef.current.get(id);
        if (!currentEntry || currentEntry.runId !== runId) {
          return;
        }

        try {
          await simulateChunkUpload(
            chunk.blob,
            chunk.index,
            currentEntry.totalChunks,
            currentEntry.file.name,
            controller.signal,
          );
        } catch (err) {
          const latest = runtimeMapRef.current.get(id);
          if (!latest || latest.runId !== runId) {
            return;
          }

          latest.controller = null;

          const isAbort =
            (err instanceof DOMException && err.name === "AbortError") ||
            controller.signal.aborted;

          if (isAbort) {
            setItems((prev) =>
              prev.map((item) =>
                item.id === id
                  ? {
                      ...item,
                      status: "cancelled",
                      message: `Cancelled at chunk ${latest.completedChunks} of ${latest.totalChunks}.`,
                      canCancel: false,
                      canRetry: true,
                      canRemove: true,
                    }
                  : item,
              ),
            );
            return;
          }

          const errorMessage =
            err instanceof Error ? err.message : "Upload failed unexpectedly.";

          setItems((prev) =>
            prev.map((item) =>
              item.id === id
                ? {
                    ...item,
                    status: "failed",
                    message: errorMessage,
                    canCancel: false,
                    canRetry: true,
                    canRemove: true,
                  }
                : item,
            ),
          );

          batchNotifier.notify({
            type: "error",
            fileName: latest.file.name,
            errorMessage,
          });
          return;
        }

        const latestAfterChunk = runtimeMapRef.current.get(id);
        if (!latestAfterChunk || latestAfterChunk.runId !== runId) {
          return;
        }

        latestAfterChunk.completedChunks = chunk.index + 1;
        const nextProgress = Math.round(
          (latestAfterChunk.completedChunks / latestAfterChunk.totalChunks) *
            100,
        );

        setItems((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  status: "uploading",
                  progress: nextProgress,
                  canCancel: true,
                  canRetry: false,
                  canRemove: false,
                }
              : item,
          ),
        );
      }

      const finalEntry = runtimeMapRef.current.get(id);
      if (!finalEntry || finalEntry.runId !== runId) {
        return;
      }
      finalEntry.controller = null;

      setItems((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                status: "success",
                progress: 100,
                message: `Uploaded ${finalEntry.file.name} (${formatFileSize(finalEntry.file.size)}).`,
                canCancel: false,
                canRetry: false,
                canRemove: true,
              }
            : item,
        ),
      );

      batchNotifier.notify({
        type: "success",
        fileName: finalEntry.file.name,
      });
    },
    [],
  );

  const handleFileSelected = useCallback(
    (files: FileList | null): void => {
      if (!files || files.length === 0) return;

      setActiveFilter("all");

      const selectedFiles = Array.from(files);
      const newViewModels: UploadListItemViewModel[] = [];
      const uploadsToStart: Array<{ id: string; file: File; runId: number }> =
        [];

      for (const file of selectedFiles) {
        const id = createUploadId();
        const sizeLabel = formatFileSize(file.size);
        const validation = validateFileSize(file, DEFAULT_MAX_FILE_SIZE_MB);

        if (!validation.valid) {
          newViewModels.push({
            id,
            fileName: file.name,
            fileSizeLabel: sizeLabel,
            status: "rejected",
            progress: 0,
            message: validation.message,
            canCancel: false,
            canRetry: false,
            canRemove: true,
          });

          batchNotifier.notify({
            type: "invalid",
            fileName: file.name,
            reason: `exceeds the maximum allowed size of ${DEFAULT_MAX_FILE_SIZE_MB} MB.`,
          });

          continue;
        }

        const runId = nextRunIdRef.current++;

        newViewModels.push({
          id,
          fileName: file.name,
          fileSizeLabel: sizeLabel,
          status: "uploading",
          progress: 0,
          canCancel: true,
          canRetry: false,
          canRemove: false,
        });

        uploadsToStart.push({ id, file, runId });
      }

      setItems((prev) => [...newViewModels, ...prev]);

      for (const entry of uploadsToStart) {
        void startChunkedUpload(entry.id, entry.file, entry.runId);
      }
    },
    [startChunkedUpload],
  );

  const handleCancel = useCallback((id: string): void => {
    const entry = runtimeMapRef.current.get(id);
    if (!entry) return;

    // Invalidate current run and abort active timer/request
    entry.runId = nextRunIdRef.current++;
    entry.controller?.abort();
    entry.controller = null;

    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "cancelled",
              message: "Upload cancelled.",
              canCancel: false,
              canRetry: true,
              canRemove: true,
            }
          : item,
      ),
    );
  }, []);

  const handleRetry = useCallback(
    (id: string): void => {
      const entry = runtimeMapRef.current.get(id);
      if (!entry) return;

      entry.controller?.abort();
      const freshRunId = nextRunIdRef.current++;

      void startChunkedUpload(id, entry.file, freshRunId);
    },
    [startChunkedUpload],
  );

  const handleRemove = useCallback((id: string): void => {
    const entry = runtimeMapRef.current.get(id);
    if (entry) {
      entry.runId = nextRunIdRef.current++;
      entry.controller?.abort();
      runtimeMapRef.current.delete(id);
    }

    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    const mapSnapshot = runtimeMapRef.current;

    return () => {
      for (const entry of mapSnapshot.values()) {
        entry.controller?.abort();
      }
      mapSnapshot.clear();
      batchNotifier.dispose();
    };
  }, []);

  return (
    <>
      <Toaster />
      <main className="flex h-dvh flex-col overflow-hidden bg-background font-sans text-foreground">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFileSelected(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3 px-4 py-3 sm:px-6">
          <UploadHeader
            chunkSizeMb={DEFAULT_CHUNK_SIZE_MB}
            maxFileSizeMb={DEFAULT_MAX_FILE_SIZE_MB}
          />
          <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)_auto] gap-3 md:grid-cols-[minmax(0,1fr)_210px] md:grid-rows-1 md:gap-4">
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <UploadQueue
                items={visibleItems}
                maxFileSizeMb={DEFAULT_MAX_FILE_SIZE_MB}
                onFilesSelected={handleFileSelected}
                onAddFiles={() => fileInputRef.current?.click()}
                onCancel={handleCancel}
                onRetry={handleRetry}
                onRemove={handleRemove}
                onClearFilter={
                  activeFilter !== "all"
                    ? () => setActiveFilter("all")
                    : undefined
                }
              />
            </div>

            <aside
              aria-label="Upload status summary"
              className="min-w-0 shrink-0"
            >
              <StatusSummaryGrid
                counts={counts}
                activeFilter={activeFilter}
                onSelectStatus={setActiveFilter}
                onAddFiles={() => fileInputRef.current?.click()}
                variant="rail"
              />
            </aside>
          </div>
        </div>
      </main>
    </>
  );
}

export default App;
