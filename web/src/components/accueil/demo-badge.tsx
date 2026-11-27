import { cn } from "@/lib/utils";
import { t } from "@/lib/textes";

/** Signale un contenu fictif (obligatoire pour toute donnée de démonstration). */
export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      title={t.demo.titre}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium text-muted-foreground",
        className,
      )}
    >
      {t.demo.badge}
    </span>
  );
}
