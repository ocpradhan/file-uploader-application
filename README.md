# File Uploader

A React and TypeScript web application for selecting, validating, chunking, and uploading multiple files concurrently with independent per-file progress tracking, cancellation, retry support, status filtering, and batched toast notifications.

## Running the Application

### Prerequisites

- Node.js (v18+ recommended) and `npm`

### Installation and Local Development

```bash
npm install
npm run dev
```

### Production Build and Automated Tests

```bash
npm run build
npm run test
```

## Core Features and Behavior

- **Multiple file selection and mid-upload additions:** Select one or more files at once and add additional files while uploads are already in progress, with no artificial limit on the number of selected files.
- **100 MB single-file size limit:** Files exceeding 100 MB are rejected prior to upload, marked as `Rejected` in the UI, and surfaced with a clear error message and notification (such as `File <name> exceeds the maximum allowed size of 100 MB.`).
- **Automatic, independent, and concurrent uploads:** Selected valid files start uploading automatically as independent items with concurrent execution across multiple files.
- **Chunked uploads and per-file progress:** Files are split into fixed-size chunks (5 MB) and uploaded through a simulated async layer. Each upload displays its own progress from `0%` to `100%` based on completed chunks rather than jumping from `0%` to `100%` or sharing across files.
- **Upload statuses and controls:** Every file card displays file details, progress, current status (`Uploading`, `Success`, `Failed`, `Cancelled`, `Rejected`), and available actions (`Cancel` for active uploads, `Retry` for failed uploads), alongside status filtering.
- **Independent cancellation and retry:** Cancelling an in-flight upload aborts its active operation, stops remaining chunks from uploading, sets its status to `Cancelled`, prevents later transitions to `Success` or `Failed`, and leaves concurrent uploads unaffected. Retrying a failed upload restarts only that file and resets its progress and status while leaving other files untouched.
- **Batched notifications:** Debounced batch notifications surface upload completions, failures with error details, and invalid/oversized file rejections.

## Technical Approach

### Project Structure

- `src/App.tsx`: Coordinates upload queue state, async chunk upload execution, cancellation and retry handling, status filtering, and top-level layout.
- `src/types/upload-ui.ts`: TypeScript types and interfaces for upload states, file items, UI state, and component props.
- `src/utils/file-chunker.ts`: Handles 100 MB file-size validation, chunk-slicing, and chunk/progress calculation helpers.
- `src/utils/upload-notifier.ts`: Debounces and batches toast notifications, formats single vs. multi-file messages, prioritizes issues over successes, and provides `dispose()` cleanup.
- `src/custom-components`: Feature UI components for file selection/dropzone, status summary and filtering, upload queue, upload item cards, and status badges.
- `src/components/ui/`: Reusable UI primitives, including toast and scroll/menu components.
- `src/*.test.tsx` and `src/utils/*.test.ts`: Automated unit and integration tests using Vitest and React Testing Library.

### Upload State, Chunking, and Progress, and Notifications

- **Upload state representation:** Files are stored in React component state as a flat queue keyed by unique upload IDs (allowing duplicate filenames cleanly) along with metadata, status, progress percentage, chunk counts, and status/error messages.Runtime handles stored in `useRef` (`AbortController` instances and run IDs) guard async loops so stale chunk callbacks cannot update cancelled or superseded runs.
- **Chunk division and progress calculation:** Each accepted file is divided into 5 MB chunks (with the final chunk containing the remaining bytes) in `src/utils/file-chunker.ts`. A file transitions to `Success` only after all of its chunks finish without error, and per-file progress (`0%`-`100%`) reflects chunk completion for that file.
- **Upload simulation and failure generation:** A simulated async upload service processes chunks with timed delays and produces both successful chunk completions and simulated failures (including deterministic failure triggers on matching filenames/chunks or simulated network errors) with descriptive error messages.
- **Cancellation and retry:** Cancelling and in-flight upload triggers its `AbortController`, halts further chunk uploads for that item, sets its status to `Cancelled`, and ignores trailing async completions so it does not later flip to `Success` or `Failed`. Retrying a failed upload increments its run ID, resets progress and status, and restarts the upload from chunk 1 for that selected file only.
- **Notifications:** `src/utils/upload-notifier.ts` (`createBatchNotifier`) collects upload events (`success`, `error`, `invalid`) and flushes them after a debounce delay so rapid events group into clean toast notifications rather than spamming toasts. Multiple successes in a batch summarize into a batch completion message (while a single event formats file specific details), error and invalid file notifications take priority over successes within the same batch, and `dispose()` clears any pending timer on cleanup.

## Trade-offs and Future Improvements

- **Chunk size and sequential chunking:** Using 5 MB chunks processed sequentially per file keeps chunk slicing, progress calculation, cancellation, and error handling predictable in a simulated client-side environment without server-side chunk assembly.
- **Failure simulation and full-file retry:** Simulating failures deterministically or via mock errors makes failure and retry behavior reliable to test without external backend dependencies. Retrying restarts the entire file upload cleanly rather than resuming individual failed chunks.
- **State management and queue structure:** Local React state combined with `useRef` handles (`AbortController` and run IDs) avoids external store boilerplate while keeping async lifecycle guards explicit. A flat file queue was chosen over nested folder hierarchies to keep queue management, filtering, and per-file actions clear and focused.
- **Production backend evolution:** With a real backend, I would integrate real multipart or presigned chunk upload endpoints, server-side chunk merging, retry/resume for individual failed chunks, configurable file and chunk concurrency limits, and persistent upload state or authentication where required.
- **Batched Notifications vs. per-file toasts:** While firing an individual toast for every successful upload works for small selections, uploading dozens or hundreds of files at once would flood the UI with overlapping notifications. Debouncing and grouping events in `src/utils/upload-notifier.ts` keeps single file notifications specific while summarizing bulk completions cleanly and prioritizing failures or rejected files.
- **Persisting upload history and large files:** Upload metadata and status history could be persisted in `localStorage` or `sessionStorage` across reloads, though raw file binaries/blobs are too large for browser storage limits and cannot be reliably serialized across sessions. Supporting true cross-session persistence and resumable uploads for large files would require a backend service (such as tracking upload sessions/chunk state in a database and storing file chunks or objects in persistent storage), which is beyond the scope of this frontend-only implementation and an area I would explore further as I build more backend workflows.
- **File previews (skipped optional enhancement):** In place image and PDF previews inside UploadItemCard were intentionally skipped since file previews are an optional enhancement in the assignment, keeping the queue cards lightweight and avoiding browser PDF-frame quirks or extra memory overhead on large files (up to 100 MB); if added later, I would render standard image previews cleanly via URL.createObjectURL with proper lifecycle cleanup and render PDF page previews on demand (such as via pdfjs-dist or a dedicated preview view) without slowing down the upload queue.
- **Simulated failures and automated testing:** Because there is no real backend server, simulated chunk or network failures are triggered deterministically in the mock upload layer (such as failing on chunk 2 for files containing "fail") rather than via browser offline mode, and are verified through automated tests in App.test.tsx and upload-notifier.test.ts alongside manual UI checks.
- **Contextual action menu:** File actions (Cancel, Retry, Remove) are grouped inside each card's action menu (⋮) based on upload status to keep cards compact and consistent across viewports while preserving predictable test selectors.
