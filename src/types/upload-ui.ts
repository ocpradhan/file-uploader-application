export type UiUploadStatus =
  | "uploading"
  | "success"
  | "failed"
  | "cancelled"
  | "rejected";

export interface UploadSummaryCounts {
  uploading: number;
  success: number;
  failed: number;
  cancelled: number;
  rejected: number;
}

export interface UploadListItemViewModel {
  id: string;
  fileName: string;
  fileSizeLabel: string;
  status: UiUploadStatus;
  progress: number;
  chunkSummary?: string;
  message?: string;
  canCancel: boolean;
  canRetry: boolean;
  canRemove: boolean;
}

export interface FileChunk {
  index: number;
  totalChunks: number;
  start: number;
  end: number;
  size: number;
  blob: Blob;
}

export type UploadValidationResult =
  | { valid: true }
  | { valid: false; message: string };
