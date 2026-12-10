import { describe, expect, it } from "vitest";
import {
  DEFAULT_CHUNK_SIZE_MB,
  DEFAULT_MAX_FILE_SIZE_MB,
  MB,
  createFileChunks,
  validateFileSize,
  formatFileSize,
} from "./file-chunker";

describe("File Chunker", () => {
  describe("validateFileSize", () => {
    it("should reject files larger than the max size limit", () => {
      const oversizedBytes = (DEFAULT_MAX_FILE_SIZE_MB + 1) * 1024 * 1024;
      const file = new File([new Uint8Array(8)], "video.mp4", {
        type: "video/mp4",
      });
      Object.defineProperty(file, "size", { value: oversizedBytes });

      const result = validateFileSize(file, DEFAULT_MAX_FILE_SIZE_MB);
      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(result.message).toContain("100 MB");
      }
    });

    it("should accept files at or under the max size limit", () => {
      const exactLimitBytes = DEFAULT_MAX_FILE_SIZE_MB * 1024 * 1024;
      const file = new File([new Uint8Array(10)], "archive.zip");
      Object.defineProperty(file, "size", { value: exactLimitBytes });

      expect(validateFileSize(file, DEFAULT_MAX_FILE_SIZE_MB)).toEqual({
        valid: true,
      });
    });
  });

  describe("createFileChunks", () => {
    it("should split a 23 MB file into 5 MB, 5 MB, 5MB, 5MB, and 3 MB chunks", () => {
      const file = new File([new Uint8Array(23 * MB)], "report.pdf");

      const chunks = createFileChunks(file, DEFAULT_CHUNK_SIZE_MB);

      const sizesInMb = chunks.map((chunk) => chunk.size / MB);

      expect(chunks).toHaveLength(5);
      expect(sizesInMb).toEqual([5, 5, 5, 5, 3]);
    });
  });

  describe("formatFileSize", () => {
    it("should return '0 B' for zero or negative byte counts", () => {
      expect(formatFileSize(0)).toBe("0 B");
      expect(formatFileSize(-500)).toBe("0 B");
    });

    it("should format bytes without decimals when exponent is 0", () => {
      expect(formatFileSize(1)).toBe("1 B");
      expect(formatFileSize(512)).toBe("512 B");
      expect(formatFileSize(1023)).toBe("1023 B");
    });

    it("should use one decimal place when scaled value is under 10", () => {
      expect(formatFileSize(1024)).toBe("1.0 KB");
      expect(formatFileSize(1536)).toBe("1.5 KB");
      expect(formatFileSize(5 * MB)).toBe("5.0 MB");
    });

    it("should round to a whole number when scaled value is 10 or greater", () => {
      expect(formatFileSize(10 * 1024)).toBe("10 KB");
      expect(formatFileSize(23 * MB)).toBe("23 MB");
      expect(formatFileSize(100 * MB)).toBe("100 MB");
    });

    it("should format GB and caps units at GB for very large sizes", () => {
      const gb = 1024 * MB;
      expect(formatFileSize(2 * gb)).toBe("2.0 GB");
      expect(formatFileSize(15 * gb)).toBe("15 GB");
      expect(formatFileSize(2048 * gb)).toBe("2048 GB");
    });
  });
});
