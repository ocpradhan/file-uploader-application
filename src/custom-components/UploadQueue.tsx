import type { UploadListItemViewModel } from "@/types/upload-ui";
import UploadEmptyState from "./UploadEmptyState";
import UploadItemCard from "./UploadItemCard";

export interface UploadQueueProps {
  items: readonly UploadListItemViewModel[];
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
  onClearFilter?: () => void;
}

export default function UploadQueue({
  items,
  onCancel,
  onRetry,
  onRemove,
  onClearFilter,
}: UploadQueueProps) {
  const fileCountLabel =
    items.length === 1 ? "1 file" : `${items.length} files`;

  return (
    <section aria-label="Uploads queue" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">Uploads</h2>
        <span className="text-sm text-muted-foreground tabular-nums">
          {fileCountLabel}
        </span>
      </div>

      {items.length === 0 ? (
        <UploadEmptyState
          title={onClearFilter ? "No matching uploads" : "No uploads yet"}
          description={
            onClearFilter
              ? "No files match the currently selected status filter."
              : "Selected files appear here with live progress."
          }
          actionLabel={onClearFilter ? "Show all files" : undefined}
          onAction={onClearFilter}
        />
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Selected files">
          {items.map((item) => (
            <li key={item.id}>
              <UploadItemCard
                item={item}
                onCancel={onCancel}
                onRetry={onRetry}
                onRemove={onRemove}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
