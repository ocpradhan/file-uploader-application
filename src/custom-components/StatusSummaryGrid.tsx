import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { UiUploadStatus, UploadSummaryCounts } from "@/types/upload-ui";
import { Filter, Plus } from "lucide-react";

export interface StatusSummaryGridProps {
  counts: UploadSummaryCounts;
  activeFilter?: UiUploadStatus | "all";
  onSelectStatus?: (status: UiUploadStatus | "all") => void;
  onAddFiles?: () => void;
  variant?: "rail" | "row";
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
  onAddFiles,
  variant = "rail",
}: StatusSummaryGridProps) {
  const railLayoutClass =
    variant === "rail"
      ? "flex justify-center flex-wrap items-center gap-1.5 md:grid md:grid-cols-1 md:gap-2.5"
      : "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5";

  return (
    <div className={railLayoutClass} aria-label="Upload status summary">
      {STATUS_CARDS.map(({ key, label, dotClassName }) => {
        const isSelected = activeFilter === key;
        const count = counts[key];

        if (variant === "rail") {
          const mobilePill = (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-medium transition-colors md:hidden cursor-pointer ${
                onSelectStatus
                  ? isSelected
                    ? "border-primary bg-accent text-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-accent/40"
                  : "border-border bg-card text-muted-foreground"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotClassName}`}
                aria-hidden="true"
              />
              <span>{label}</span>
              <span className="font-semibold text-foreground tabular-nums">
                {count}
              </span>
            </span>
          );

          const desktopCard = (
            <Card
              className={`hidden gap-1.5 py-3 transition-colors md:flex cursor-pointer ${
                onSelectStatus
                  ? isSelected
                    ? "border-primary bg-accent/60"
                    : "hover:bg-accent/30"
                  : ""
              }`}
            >
              <CardHeader className="px-3.5 py-0">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${dotClassName}`}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </CardTitle>
                  {onSelectStatus && (
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-medium transition-colors ${
                        isSelected
                          ? "text-foreground"
                          : "text-muted-foreground/70 group-hover:text-muted-foreground"
                      }`}
                    >
                      <Filter className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>{isSelected ? "Filtered" : "Filter"}</span>
                    </span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="px-3.5 py-0">
                <p className="text-xl font-semibold tracking-tight text-foreground tabular-nums">
                  {count}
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
                className="group w-auto rounded-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:w-full md:rounded-xl"
              >
                {mobilePill}
                {desktopCard}
              </button>
            );
          }

          return (
            <div key={key} className="w-auto md:w-full">
              {mobilePill}
              {desktopCard}
            </div>
          );
        }

        const cardBody = (
          <Card
            className={`gap-1.5 py-3 transition-colors ${
              onSelectStatus
                ? isSelected
                  ? "border-primary bg-accent/60"
                  : "hover:bg-accent/30"
                : ""
            }`}
          >
            <CardHeader className="px-3.5 py-0">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${dotClassName}`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </CardTitle>
                {onSelectStatus && (
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-medium transition-colors ${
                      isSelected
                        ? "text-foreground"
                        : "text-muted-foreground/70 group-hover:text-muted-foreground"
                    }`}
                  >
                    <Filter className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>{isSelected ? "Filtered" : "Filter"}</span>
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="px-3.5 py-0">
              <p className="text-xl font-semibold tracking-tight text-foreground tabular-nums">
                {count}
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
              className="group w-full rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {cardBody}
            </button>
          );
        }

        return <div key={key}>{cardBody}</div>;
      })}

      {variant === "rail" && onAddFiles && (
        <button
          type="button"
          onClick={onAddFiles}
          aria-label="Add files"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-500 text-white shadow-xs transition hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
