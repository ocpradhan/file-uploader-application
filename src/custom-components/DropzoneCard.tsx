import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import { UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export interface DropzoneCardProps {
  maxFileSizeMb?: number;
  disabled?: boolean;
  onFilesSelected: (files: FileList | null) => void;
}

export default function DropzoneCard({
  maxFileSizeMb = 100,
  disabled = false,
  onFilesSelected,
}: DropzoneCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragCounterRef = useRef<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const openFilePicker = (): void => {
    if (disabled) return;
    fileInputRef.current?.click();
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    onFilesSelected(event.target.files);
    // Reset input value so selecting the same file again still triggers onChange
    event.target.value = "";
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;

    dragCounterRef.current += 1;
    if (event.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) {
      event.dataTransfer.dropEffect = "none";
      return;
    }
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;

    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragging(false);

    if (disabled) return;
    onFilesSelected(event.dataTransfer.files);
  };

  return (
    <section aria-label="File selection dropzone">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        disabled={disabled}
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Select files to upload"
      />

      <Card
        role="region"
        aria-label="Drag and drop files area"
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex min-h-65 flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center transition-colors ${
          disabled
            ? "cursor-not-allowed border-border/60 bg-card/40 opacity-60"
            : isDragging
              ? "border-primary bg-accent/50"
              : "border-border bg-card/70 hover:border-muted-foreground/50 hover:bg-card"
        }`}
      >
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-muted/60 text-muted-foreground">
          <UploadCloud className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="text-base font-semibold text-foreground">
          {isDragging ? "Drop files to start uploading" : "Drop files here"}
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          Or select them from your device. Max {maxFileSizeMb} MB per file.
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={openFilePicker}
          disabled={disabled}
          className="mt-5 gap-2"
        >
          <UploadCloud className="h-4 w-4" aria-hidden="true" />
          <span>Select Files</span>
        </Button>
      </Card>
    </section>
  );
}
