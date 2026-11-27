import { Skeleton } from "@/components/ui/skeleton";

export default function ChargementRecherche() {
  return (
    <div aria-busy="true" aria-live="polite" className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <span className="sr-only">Chargement…</span>
      <Skeleton className="h-10 w-2/3 rounded-xl" />
      <Skeleton className="mt-6 h-14 w-full max-w-3xl rounded-full" />
      <div className="mt-6 flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-20 rounded-full" />
        ))}
      </div>
      <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
