import type { UiUploadStatus, UploadSummaryCounts } from "@/types/upload-ui";
import StatusSummaryGrid from "./StatusSummaryGrid";

export interface UploadHeaderProps {
  counts: UploadSummaryCounts;
  chunkSizeMb?: number;
  maxFileSizeMb?: number;
  activeFilter?: UiUploadStatus | "all";
  onSelectStatus?: (status: UiUploadStatus | "all") => void;
}

export default function UploadHeader({
  counts,
  chunkSizeMb = 5,
  maxFileSizeMb = 100,
  activeFilter,
  onSelectStatus,
}: UploadHeaderProps) {
  return (
    <header className="flex flex-col gap-5">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          File Uploader
        </h1>
        <p className="text-sm text-muted-foreground">
          Files upload in {chunkSizeMb} MB chunks. Each file can be up to{" "}
          {maxFileSizeMb} MB.
        </p>
      </div>

      <StatusSummaryGrid
        counts={counts}
        activeFilter={activeFilter}
        onSelectStatus={onSelectStatus}
      />
    </header>
  );
}
