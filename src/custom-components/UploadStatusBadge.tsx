import type { ComponentType } from "react";
import { AlertCircle, Ban, CheckCircle2, Loader2, XCircle } from "lucide-react";
import type { UiUploadStatus } from "@/types/upload-ui";

export interface UploadStatusBadgeProps {
  status: UiUploadStatus;
  showIcon?: boolean;
}

interface StatusBadgeStyle {
  label: string;
  badgeClassName: string;
  Icon: ComponentType<{ className?: string }>;
  iconClassName: string;
}

const STATUS_BADGE_STYLES: Record<UiUploadStatus, StatusBadgeStyle> = {
  uploading: {
    label: "Uploading",
    badgeClassName: "border-sky-500/30 bg-sky-500/10 text-sky-400",
    Icon: Loader2,
    iconClassName: "animate-spin",
  },
  success: {
    label: "Success",
    badgeClassName: "border-emerald-500/30 bg-emerald-500/10 text-emerald-500",
    Icon: CheckCircle2,
    iconClassName: "",
  },
  failed: {
    label: "Failed",
    badgeClassName: "border-rose-500/30 bg-rose-500/10 text-rose-500",
    Icon: XCircle,
    iconClassName: "",
  },
  cancelled: {
    label: "Cancelled",
    badgeClassName: "border-amber-500/30 bg-amber-500/10 text-amber-400",
    Icon: Ban,
    iconClassName: "",
  },
  rejected: {
    label: "Rejected",
    badgeClassName: "border-rose-400/30 bg-rose-400/10 text-rose-400",
    Icon: AlertCircle,
    iconClassName: "",
  },
};

export function UploadStatusBadge({
  status,
  showIcon = true,
}: UploadStatusBadgeProps) {
  const { label, badgeClassName, Icon, iconClassName } =
    STATUS_BADGE_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeClassName}`}
    >
      {showIcon && (
        <Icon
          className={`h-3.5 w-3.5 shrink-0 ${iconClassName}`}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  );
}

export default UploadStatusBadge;
