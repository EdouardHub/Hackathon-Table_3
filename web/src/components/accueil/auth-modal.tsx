"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
/** Vrai si un membre est connecté : les éléments verrouillés s'affichent alors en clair. */
const ConnecteContext = createContext(false);

/**
 * Modale « Crée ton compte pour continuer », ouverte par tout élément verrouillé.
 * Un seul bouton « Se connecter » (social, C6) : la page de connexion propose
 * aussi la première connexion, qui crée le compte. Retour sur la page en cours (Q-SOC-04).
 */
export function AuthModalProvider({ children, connecte = false }: { children: ReactNode; connecte?: boolean }) {
  const [demande, setDemande] = useState<DemandeCompte | null>(null);
  // Après la connexion, social renvoie sur `suivant` (C9) : on revient sur la page en cours.
  const chemin = usePathname();
  const parametres = useSearchParams().toString();
  const pageActuelle = parametres ? `${chemin}?${parametres}` : chemin;

  const demanderCompte = useCallback((suivante: DemandeCompte = {}) => setDemande(suivante), []);

  return (
    <AuthModalContext.Provider value={demanderCompte}>
      <ConnecteContext.Provider value={connecte}>{children}</ConnecteContext.Provider>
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
          <div className="flex flex-col gap-3">
            <Link
              href={routes.connexionPuis(pageActuelle)}
              className={cn(buttonVariants({ size: "lg" }), "h-11 self-start px-5 text-base font-semibold")}
            >
              {t.compte.seConnecter}
            </Link>
            <p className="text-sm text-muted-foreground">{t.compte.premiereFois}</p>
          </div>
        </DialogContent>
      </Dialog>
    </AuthModalContext.Provider>
  );
}

/** Vrai si un membre est connecté (passé par la page à `<AuthModalProvider connecte>`). */
export function useConnecte() {
  return useContext(ConnecteContext);
}

export function useAuthModal() {
  const demanderCompte = useContext(AuthModalContext);
  if (!demanderCompte) throw new Error("useAuthModal doit être utilisé dans <AuthModalProvider>.");
  return demanderCompte;
}
