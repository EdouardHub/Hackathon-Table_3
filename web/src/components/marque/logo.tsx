import { cn } from "@/lib/utils";

/**
 * Logo de What'Sup (proposition B, choisie le 27/11, D-FRT-06) : une bulle de
 * discussion avec un « W » tracé comme une ligne qui monte et redescend.
 * Mêmes tracés que web/src/app/icon.svg et web/public/marque/.
 */
export const COULEUR_LOGO = "#1f72b8";
export const TRACE_BULLE =
  "M14 4h20a10 10 0 0 1 10 10v12a10 10 0 0 1-10 10H23l-9 8v-8a10 10 0 0 1-10-10V14A10 10 0 0 1 14 4z";
export const TRACE_W = "12,13 17.5,27 24,16 30.5,27 36,13";

/** Le pictogramme seul (décoratif : le nom est donné à côté ou par le lien qui l'entoure). */
export function MarqueLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden focusable="false" className={cn("size-8 shrink-0", className)}>
      <path d={TRACE_BULLE} fill={COULEUR_LOGO} />
      <polyline
        points={TRACE_W}
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Pictogramme + nom, pour l'en-tête. */
export function Logo({ nom, className }: { nom: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <MarqueLogo />
      <span className="font-heading text-2xl font-extrabold tracking-tight text-foreground">{nom}</span>
    </span>
  );
}
