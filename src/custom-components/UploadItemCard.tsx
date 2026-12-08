import {
  AlertCircle,
  Ban,
  CheckCircle2,
  FileText,
  MoreVertical,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  const hasMenuActions = item.canCancel || item.canRetry || item.canRemove;

  return (
    <article
      aria-label={`Upload item ${item.fileName}`}
      className="relative transition-colors hover:bg-muted/30"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-muted/50 text-muted-foreground">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-foreground">
                {item.fileName}
              </h3>
              <UploadStatusBadge status={item.status} showIcon />
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground tabular-nums">
              <span>{item.fileSizeLabel}</span>

              {item.message && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    role={
                      item.status === "failed" || item.status === "rejected"
                        ? "alert"
                        : undefined
                    }
                    className={
                      item.status === "failed" || item.status === "rejected"
                        ? "text-rose-400"
                        : "text-muted-foreground"
                    }
                  >
                    {item.message}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {item.status === "uploading" && (
            <span className="text-sm font-semibold text-foreground tabular-nums">
              {progress}%
            </span>
          )}
          {item.status === "success" && (
            <CheckCircle2
              className="h-4 w-4 text-emerald-500"
              aria-hidden="true"
            />
          )}
          {(item.status === "failed" || item.status === "rejected") && (
            <AlertCircle className="h-4 w-4 text-rose-500" aria-hidden="true" />
          )}
          {item.status === "cancelled" && (
            <Ban className="h-4 w-4 text-amber-400" aria-hidden="true" />
          )}

          {hasMenuActions && (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label={`Actions for ${item.fileName}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-muted"
              >
                <MoreVertical className="h-4 w-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {item.canCancel && (
                  <DropdownMenuItem onClick={() => onCancel(item.id)}>
                    <X className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Cancel</span>
                  </DropdownMenuItem>
                )}
                {item.canRetry && (
                  <DropdownMenuItem onClick={() => onRetry(item.id)}>
                    <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Retry</span>
                  </DropdownMenuItem>
                )}
                {item.canRemove && (
                  <DropdownMenuItem
                    onClick={() => onRemove(item.id)}
                    className="text-rose-400 focus:text-rose-300"
                  >
                    <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                    <span>Remove</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {item.status === "uploading" && (
        <div
          role="progressbar"
          aria-label={`${item.fileName} upload progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mx-4 mb-2.5 h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div
            className={`h-full rounded-full transition-[width] duration-200 ${barClassName}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </article>
  );
}
