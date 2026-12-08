import {
  AlertCircle,
  Ban,
  CheckCircle2,
  FileText,
  Loader2,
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
  UiUploadStatus,
  UploadListItemViewModel,
} from "@/types/upload-ui";
import UploadStatusBadge from "./UploadStatusBadge";

export interface UploadItemCardProps {
  item: UploadListItemViewModel;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}

function clampProgress(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function CompactStatusIcon({ status }: { status: UiUploadStatus }) {
  switch (status) {
    case "uploading":
      return (
        <Loader2
          className="h-4 w-4 shrink-0 animate-spin text-sky-400 sm:hidden"
          aria-hidden="true"
        />
      );
    case "success":
      return (
        <CheckCircle2
          className="h-4 w-4 shrink-0 text-emerald-500 sm:hidden"
          aria-hidden="true"
        />
      );
    case "failed":
    case "rejected":
      return (
        <AlertCircle
          className="h-4 w-4 shrink-0 text-rose-500 sm:hidden"
          aria-hidden="true"
        />
      );
    case "cancelled":
      return (
        <Ban
          className="h-4 w-4 shrink-0 text-amber-400 sm:hidden"
          aria-hidden="true"
        />
      );
  }
}

export default function UploadItemCard({
  item,
  onCancel,
  onRetry,
  onRemove,
}: UploadItemCardProps) {
  const progress = clampProgress(item.progress);
  const hasMenuActions = item.canCancel || item.canRetry || item.canRemove;
  const showMessage = Boolean(item.message) && item.status !== "success";
  const isErrorMessage = item.status === "failed" || item.status === "rejected";

  return (
    <article
      aria-label={`Upload item ${item.fileName}`}
      className="flex h-full flex-col justify-between rounded-xl border border-border bg-card p-3 shadow-xs transition-colors hover:bg-muted/20"
    >
      {/* Top bar: responsive status + action menu */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <CompactStatusIcon status={item.status} />
          <span className="hidden sm:inline-flex">
            <UploadStatusBadge status={item.status} showIcon />
          </span>
          {item.status === "uploading" && (
            <span className="text-xs font-semibold text-foreground tabular-nums">
              {progress}%
            </span>
          )}
        </div>

        {hasMenuActions ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Actions for ${item.fileName}`}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-muted cursor-pointer"
            >
              <MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              {item.canCancel && (
                <DropdownMenuItem
                  onClick={() => onCancel(item.id)}
                  className="cursor-pointer"
                >
                  <X className="mr-2 h-4 w-4" aria-hidden="true" />
                  <span>Cancel</span>
                </DropdownMenuItem>
              )}
              {item.canRetry && (
                <DropdownMenuItem
                  onClick={() => onRetry(item.id)}
                  className="cursor-pointer"
                >
                  <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
                  <span>Retry</span>
                </DropdownMenuItem>
              )}
              {item.canRemove && (
                <DropdownMenuItem
                  onClick={() => onRemove(item.id)}
                  className="text-rose-400 focus:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                  <span>Remove</span>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="h-7 w-7 shrink-0" aria-hidden="true" />
        )}
      </div>

      {/* Center document preview slot */}
      <div className="my-3 flex h-28 items-center justify-center rounded-lg border border-border/60 bg-muted/30 text-muted-foreground">
        <FileText className="h-9 w-9" aria-hidden="true" />
      </div>

      {/* Progress bar only while uploading */}
      {item.status === "uploading" && (
        <div
          role="progressbar"
          aria-label={`${item.fileName} upload progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-sky-400 transition-[width] duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Footer: file name, size, and error/rejection/cancel reason */}
      <div className="min-w-0">
        <h3
          title={item.fileName}
          className="truncate text-center text-xs font-medium text-foreground sm:text-sm"
        >
          {item.fileName}
        </h3>
        <p className="mt-0.5 text-center text-[11px] text-muted-foreground tabular-nums">
          {item.fileSizeLabel}
        </p>

        {showMessage && (
          <p
            role={isErrorMessage ? "alert" : undefined}
            className={`mt-1 line-clamp-2 text-center text-[11px] ${
              isErrorMessage ? "text-rose-400" : "text-muted-foreground"
            }`}
          >
            {item.message}
          </p>
        )}
      </div>
    </article>
  );
}
