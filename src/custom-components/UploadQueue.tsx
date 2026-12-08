import { Card } from "@/components/ui/card";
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
    items.length === 1 ? "1 FILE" : `${items.length} FILES`;

  if (items.length === 0) {
    return (
      <section aria-label="Uploads queue" className="flex flex-col gap-3">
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
      </section>
    );
  }

  return (
    <section aria-label="Uploads queue" className="flex flex-col gap-2">
      <Card className="gap-0 overflow-hidden py-0 shadow-xs">
        <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
          <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            {fileCountLabel}
          </h2>
          {onClearFilter && (
            <button
              type="button"
              onClick={onClearFilter}
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Show all
            </button>
          )}
        </div>

        <ul className="divide-y divide-border/60" aria-label="Selected files">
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
      </Card>
    </section>
  );
}
