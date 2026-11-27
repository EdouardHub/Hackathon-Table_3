import { Skeleton } from "@/components/ui/skeleton";

/** Squelette affiché pendant le chargement d'une page. */
export default function Chargement() {
  return (
    <div aria-busy="true" aria-live="polite" className="px-4 pt-14 pb-20 sm:px-6 md:pt-20">
      <span className="sr-only">Chargement…</span>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-5">
        <Skeleton className="h-12 w-4/5 rounded-xl" />
        <Skeleton className="h-6 w-3/5" />
        <Skeleton className="mt-4 h-12 w-80 max-w-full rounded-full" />
        <Skeleton className="h-16 w-full rounded-full" />
      </div>
      <div className="mx-auto mt-14 flex max-w-6xl justify-center gap-6 overflow-hidden">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="size-[76px] shrink-0 rounded-full" />
        ))}
      </div>
      <div className="mx-auto mt-16 grid max-w-6xl grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
