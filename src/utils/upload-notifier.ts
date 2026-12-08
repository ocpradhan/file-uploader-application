import { toast } from "@/components/ui/toast";

export type UploadNotification =
  | {
      type: "success";
      fileName: string;
    }
  | {
      type: "error";
      fileName: string;
      errorMessage: string;
    }
  | {
      type: "invalid";
      fileName: string;
      reason: string;
    };

export interface BatchNotifier {
  notify: (notification: UploadNotification) => void;
  flush: () => void;
  dispose: () => void;
}

export function createBatchNotifier(flushDelayMs = 250): BatchNotifier {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let successes: Extract<UploadNotification, { type: "success" }>[] = [];
  let issues: Exclude<UploadNotification, { type: "success" }>[] = [];

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function flush(): void {
    clearTimer();

    const batchSuccesses = successes;
    const batchIssues = issues;
    successes = [];
    issues = [];

    if (batchIssues.length > 0) {
      if (batchIssues.length === 1) {
        const issue = batchIssues[0];
        toast.add({
          type: "error",
          title: issue.type === "invalid" ? "Invalid file" : "Upload failed",
          description:
            issue.type === "invalid"
              ? `File ${issue.fileName} ${issue.reason}`
              : `Failed to upload ${issue.fileName}: ${issue.errorMessage}`,
        });
      } else {
        toast.add({
          type: "error",
          title: "Some files need attention",
          description: `${batchIssues.length} files failed or were rejected. Check the queue for details.`,
        });
      }
      return;
    }

    if (batchSuccesses.length === 1) {
      toast.add({
        type: "success",
        title: "Upload complete",
        description: `File ${batchSuccesses[0].fileName} uploaded successfully!`,
      });
    } else if (batchSuccesses.length > 1) {
      toast.add({
        type: "success",
        title: "Uploads complete",
        description: `${batchSuccesses.length} files uploaded successfully!`,
      });
    }
  }

  function notify(notification: UploadNotification): void {
    if (notification.type === "success") {
      successes.push(notification);
    } else {
      issues.push(notification);
    }

    clearTimer();
    timer = setTimeout(flush, flushDelayMs);
  }

  function dispose(): void {
    clearTimer();
    successes = [];
    issues = [];
  }

  return { notify, flush, dispose };
}

export const batchNotifier = createBatchNotifier();
