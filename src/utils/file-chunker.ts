import type { FileChunk } from "@/types/upload-ui";

export const MB = 1024 * 1024;
export const DEFAULT_MAX_FILE_SIZE_MB = 100;
export const DEFAULT_CHUNK_SIZE_MB = 5;

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / Math.pow(1024, exponent);
  return `${value >= 10 || exponent === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exponent]}`;
}

export function validateFileSize(
  file: File,
  maxFileSizeMb = DEFAULT_MAX_FILE_SIZE_MB,
): { valid: true } | { valid: false; message: string } {
  const maxBytes = maxFileSizeMb * MB;
  if (file.size > maxBytes) {
    return {
      valid: false,
      message: `File ${file.name} exceeds the maximum allowed size of ${maxFileSizeMb} MB.`,
    };
  }
  return { valid: true };
}

export function createFileChunks(
  file: File,
  chunkSizeMb = DEFAULT_CHUNK_SIZE_MB,
): FileChunk[] {
  const chunkSizeBytes = Math.max(1, Math.round(chunkSizeMb * MB));
  if (file.size === 0) {
    return [
      {
        index: 0,
        totalChunks: 1,
        start: 0,
        end: 0,
        size: 0,
        blob: file.slice(0, 0),
      },
    ];
  }

  const totalChunks = Math.ceil(file.size / chunkSizeBytes);
  const chunks: FileChunk[] = [];

  for (let index = 0; index < totalChunks; index += 1) {
    const start = index * chunkSizeBytes;
    const end = Math.min(file.size, start + chunkSizeBytes);
    chunks.push({
      index,
      totalChunks,
      start,
      end,
      size: end - start,
      blob: file.slice(start, end),
    });
  }

  return chunks;
}
