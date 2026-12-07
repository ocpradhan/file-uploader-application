import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface UploadEmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function UploadEmptyState({
  title = "No uploads yet",
  description = "Selected files appear here with live progress.",
  actionLabel,
  onAction,
}: UploadEmptyStateProps) {
  return (
    <div className="flex min-h-52.5 flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-card/50 px-6 py-10 text-center">
      <div className="mb-3.5 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-muted/60 text-muted-foreground">
        <FileText className="h-4 w-4" aria-hidden="true" />
      </div>

      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>

      {actionLabel && onAction && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAction}
          className="mt-4"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
