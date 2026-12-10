import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/button";

export interface UploadHeaderProps {
  chunkSizeMb?: number;
  maxFileSizeMb?: number;
}

export default function UploadHeader({
  chunkSizeMb = 5,
  maxFileSizeMb = 100,
}: UploadHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <header className="sticky top-0 z-20 -mx-4 flex flex-col justify-between gap-1 border-b border-border/60 bg-background/90 px-4 py-2.5 backdrop-blur-xs sm:mx-0 sm:flex-row sm:items-baseline sm:gap-4 sm:px-0">
      <div className="flex flex-col justify-between gap-0.5 sm:flex-1 sm:flex-row sm:items-baseline sm:gap-4">
        <h1 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
          File Uploader
        </h1>
        <p className="text-xs text-muted-foreground">
          {chunkSizeMb} MB chunks · Max {maxFileSizeMb} MB per file
        </p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={toggleTheme}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        aria-pressed={isDark}
        title={isDark ? "Light mode" : "Dark mode"}
        className="h-8 w-8 shrink-0 bg-card focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-ring/60 cursor-pointer"
      >
        {isDark ? (
          <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        )}
      </Button>
    </header>
  );
}
