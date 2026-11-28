"use client";

import { LockIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useAuthModal, useConnecte } from "./auth-modal";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

/**
 * Contenu réservé aux membres : visible mais flouté, inaccessible au clavier,
 * avec un bouton cadenas qui ouvre la modale de compte. Pour un membre connecté, le contenu s'affiche en clair.
 */
export function LockedOverlay({
  children,
  label,
  raison,
  apercu,
  className,
}: {
  children: ReactNode;
  /** Nom accessible du bouton, ex. « Lire la discussion (compte requis) ». */
  label: string;
  raison?: string;
  /** Ce que montre la modale en aperçu flouté (par défaut : le contenu verrouillé). */
  apercu?: ReactNode;
  className?: string;
}) {
  const demanderCompte = useAuthModal();
  const connecte = useConnecte();

  if (connecte) return <div className={className}>{children}</div>;

  return (
    <div className={cn("relative isolate overflow-hidden rounded-xl", className)}>
      <div aria-hidden inert className="pointer-events-none blur-[3px] select-none">
        {children}
      </div>
      <button
        type="button"
        onClick={() => demanderCompte({ raison, apercu: apercu ?? children })}
        aria-label={label}
        className="absolute inset-0 flex items-center justify-center bg-background/40 transition-colors hover:bg-background/20 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1.5 text-sm font-medium text-foreground shadow-pop">
          <LockIcon aria-hidden className="size-4 text-primary" />
          {t.compte.verrou}
        </span>
      </button>
    </div>
  );
}
