import { RotateCcw, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type {
  UploadListItemViewModel,
  UiUploadStatus,
} from "@/types/upload-ui";
import UploadStatusBadge from "./UploadStatusBadge";

export interface UploadItemCardProps {
  item: UploadListItemViewModel;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

const PROGRESS_BAR_CLASS: Record<UiUploadStatus, string> = {
  uploading: "bg-sky-400",
  success: "bg-emerald-500",
  failed: "bg-rose-500",
  cancelled: "bg-amber-400",
  rejected: "bg-rose-400",
};

function clampProgress(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export default function UploadItemCard({
  item,
  onCancel,
  onRetry,
  onRemove,
}: UploadItemCardProps) {
  const barClassName = PROGRESS_BAR_CLASS[item.status];
  const progress = clampProgress(item.progress);

  return (
    <Card className="gap-0 p-4 shadow-xs">
      <article aria-label={`Upload item ${item.fileName}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-foreground">
                {item.fileName}
              </h3>
              <UploadStatusBadge status={item.status} showIcon />
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
              <span>{item.fileSizeLabel}</span>
              {item.chunkSummary && <span>{item.chunkSummary}</span>}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {item.canCancel && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onCancel(item.id)}
                className="gap-1.5"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </Button>
            )}

            {item.canRetry && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onRetry(item.id)}
                className="gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </Button>
            )}

            {item.canRemove && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onRemove(item.id)}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </Button>
            )}
          </div>
        </div>

        {item.status !== "rejected" && (
          <div className="mt-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div
              role="progressbar"
              aria-label={`${item.fileName} upload progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-200 ${barClassName}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {item.message && (
          <p
            role={
              item.status === "failed" || item.status === "rejected"
                ? "alert"
                : undefined
            }
            className={`mt-2.5 text-xs ${
              item.status === "failed" || item.status === "rejected"
                ? "text-rose-400"
                : "text-muted-foreground"
            }`}
          >
            {item.message}
          </p>
        )}
      </article>
    </Card>
  );
}
