import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { UiUploadStatus, UploadSummaryCounts } from "@/types/upload-ui";

export interface StatusSummaryGridProps {
  counts: UploadSummaryCounts;
  activeFilter?: UiUploadStatus | "all";
  onSelectStatus?: (status: UiUploadStatus | "all") => void;
}

interface StatusCardConfig {
  key: keyof UploadSummaryCounts;
  label: string;
  dotClassName: string;
}

const STATUS_CARDS: readonly StatusCardConfig[] = [
  { key: "uploading", label: "Uploading", dotClassName: "bg-sky-400" },
  { key: "success", label: "Success", dotClassName: "bg-emerald-500" },
  { key: "failed", label: "Failed", dotClassName: "bg-rose-500" },
  { key: "cancelled", label: "Cancelled", dotClassName: "bg-amber-400" },
  { key: "rejected", label: "Rejected", dotClassName: "bg-rose-400" },
];

export default function StatusSummaryGrid({
  counts,
  activeFilter = "all",
  onSelectStatus,
}: StatusSummaryGridProps) {
  return (
    <div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      aria-label="Upload status summary"
    >
      {STATUS_CARDS.map(({ key, label, dotClassName }) => {
        const isSelected = activeFilter === key;

        const cardBody = (
          <Card
            className={`gap-2 py-4 transition-colors ${
              onSelectStatus
                ? isSelected
                  ? "border-primary bg-accent/60"
                  : "hover:bg-accent/30"
                : ""
            }`}
          >
            <CardHeader className="px-4 py-0">
              <CardTitle className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${dotClassName}`}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 py-0">
              <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                {counts[key]}
              </p>
            </CardContent>
          </Card>
        );

        if (onSelectStatus) {
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelectStatus(isSelected ? "all" : key)}
              aria-pressed={isSelected}
              className="w-full rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {cardBody}
            </button>
          );
        }

        return <div key={key}>{cardBody}</div>;
      })}
    </div>
  );
}
