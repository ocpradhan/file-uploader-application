import { useState } from "react";
import { Plus, UploadCloud } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { UploadListItemViewModel } from "@/types/upload-ui";
import UploadItemCard from "./UploadItemCard";

export interface UploadQueueProps {
  items: readonly UploadListItemViewModel[];
  maxFileSizeMb: number;
  onFilesSelected: (files: FileList | null) => void;
  onAddFiles: () => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
  onClearFilter?: () => void;
}

export default function UploadQueue({
  items,
  maxFileSizeMb,
  onFilesSelected,
  onAddFiles,
  onCancel,
  onRetry,
  onRemove,
  onClearFilter,
}: UploadQueueProps) {
  const [isDragging, setIsDragging] = useState(false);

  const fileCountLabel =
    items.length === 1 ? "1 FILE" : `${items.length} FILES`;

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    onFilesSelected(e.dataTransfer.files);
  };

  return (
    <section
      aria-label="Uploads queue"
      className="relative flex min-h-0 flex-1 flex-col"
    >
      <Card
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex min-h-0 flex-1 flex-col gap-0 overflow-hidden py-0 shadow-xs transition-colors ${
          isDragging ? "ring-2 ring-sky-400 bg-sky-500/5" : ""
        }`}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-border/70 px-4 py-2.5">
          <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {fileCountLabel}
          </h2>
          {onClearFilter && (
            <button
              type="button"
              onClick={onClearFilter}
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
            >
              Show all
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center p-6 text-center">
            <UploadCloud
              className="mb-2 h-8 w-8 text-muted-foreground"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-foreground">
              {onClearFilter
                ? "No files match the currently selected status filter."
                : "Drop files here or use the + button to add files"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Max {maxFileSizeMb} MB per file
            </p>
          </div>
        ) : (
          <ScrollArea className="h-full min-h-0 flex-1">
            <ul
              className="grid grid-cols-1 gap-3.5 p-4 pb-20 md:grid-cols-2 lg:grid-cols-4"
              aria-label="Selected files"
            >
              {items.map((item) => (
                <li key={item.id} className="min-w-0">
                  <UploadItemCard
                    item={item}
                    onCancel={onCancel}
                    onRetry={onRetry}
                    onRemove={onRemove}
                  />
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </Card>

      {/* Floating Add (+) button */}
      {onAddFiles && (
        <button
          type="button"
          onClick={onAddFiles}
          aria-label="Add files"
          className="fixed right-6 bottom-6 z-30 hidden h-12 w-12 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg transition hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:flex cursor-pointer"
        >
          <Plus className="h-6 w-6" aria-hidden="true" />
        </button>
      )}
    </section>
  );
}
