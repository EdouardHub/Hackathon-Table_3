import { Skeleton } from "@/components/ui/skeleton";

export default function ChargementFiche() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement…</span>
      <div className="border-b border-border bg-muted/60">
        <div className="mx-auto w-full max-w-6xl space-y-4 px-4 pt-14 pb-8 sm:px-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-12 w-3/4 rounded-xl" />
          <Skeleton className="h-5 w-56" />
          <Skeleton className="h-11 w-52 rounded-full" />
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_20rem]">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    </div>
  );
}
