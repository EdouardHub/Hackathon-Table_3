"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useNiveau } from "./niveau-context";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

type DemandeCompte = {
  /** Phrase qui dit ce que le compte débloque, ex. « Pour lire les 34 réponses… ». */
  raison?: string;
  /** Aperçu flouté de ce qui est verrouillé (fil de discussion, profil…). */
  apercu?: ReactNode;
};

const AuthModalContext = createContext<((demande?: DemandeCompte) => void) | null>(null);

/**
 * Modale « Crée ton compte pour continuer », ouverte par tout élément verrouillé.
 * L'inscription relève de social (C6, lien magique) : « Chercher une formation »
 * passe par la connexion puis le questionnaire ; « J'ai déjà un compte » revient
 * sur la page en cours après la connexion (Q-SOC-04).
 */
export function AuthModalProvider({ children }: { children: ReactNode }) {
  const { niveau } = useNiveau();
  const [demande, setDemande] = useState<DemandeCompte | null>(null);
  // Après la connexion, social renvoie sur `suivant` (C9) : on revient sur la page en cours.
  const chemin = usePathname();
  const parametres = useSearchParams().toString();
  const pageActuelle = parametres ? `${chemin}?${parametres}` : chemin;

  const demanderCompte = useCallback((suivante: DemandeCompte = {}) => setDemande(suivante), []);

  return (
    <AuthModalContext.Provider value={demanderCompte}>
      {children}
      <Dialog open={demande !== null} onOpenChange={(ouvert) => !ouvert && setDemande(null)}>
        <DialogContent className="gap-5 p-6 sm:max-w-md">
          {demande?.apercu && (
            <div className="relative -mx-6 -mt-6 overflow-hidden rounded-t-xl border-b border-border bg-muted px-6 pt-6 pb-4">
              <div aria-hidden inert className="pointer-events-none blur-[3px] select-none">
                {demande.apercu}
              </div>
              <div className="absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-muted to-transparent" />
            </div>
          )}
          <DialogHeader className="gap-2">
            <DialogTitle className="text-xl font-bold">{t.compte.titre}</DialogTitle>
            <DialogDescription className="text-base leading-relaxed">
              {demande?.raison ? `${demande.raison} ` : ""}
              {t.compte.description}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 sm:flex-row-reverse">
            {/* « Chercher une formation » : inscription (lien magique de social), puis questionnaire. */}
            <Link
              href={routes.connexionPuis(routes.orientation(niveau))}
              className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-base")}
            >
              {t.compte.creer}
            </Link>
            <Link
              href={routes.connexionPuis(pageActuelle)}
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-base")}
            >
              {t.compte.dejaInscrit}
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </AuthModalContext.Provider>
  );
}

export function useAuthModal() {
  const demanderCompte = useContext(AuthModalContext);
  if (!demanderCompte) throw new Error("useAuthModal doit être utilisé dans <AuthModalProvider>.");
  return demanderCompte;
}
