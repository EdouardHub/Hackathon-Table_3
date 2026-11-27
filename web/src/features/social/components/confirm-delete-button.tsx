"use client";

import { Trash2 } from "lucide-react";
import { useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { textesSocial } from "../textes";

type Props = {
  /** Server Action déjà liée à son contenu, ex. supprimerReponse.bind(null, établissement, question, réponse). */
  action: () => Promise<void>;
  libelle: string;
  /** Question posée avant de supprimer (suppression définitive). */
  confirmation: string;
  /** Icône à la place de la corbeille (ex. pour « Fermer la conversation »). */
  icone?: ReactNode;
};

/** Bouton « Supprimer » qui demande confirmation avant d'appeler l'action. */
export function ConfirmDeleteButton({ action, libelle, confirmation, icone }: Props) {
  const [enCours, demarrer] = useTransition();
  return (
    <Button
      type="button"
      variant="ghost"
      disabled={enCours}
      onClick={() => {
        if (window.confirm(confirmation)) demarrer(() => action());
      }}
      className="h-10 gap-1.5 self-start px-3 text-sm font-semibold text-muted-foreground hover:text-destructive"
    >
      {icone ?? <Trash2 aria-hidden className="size-4" />}
      {enCours ? textesSocial.suppression.enCours : libelle}
    </Button>
  );
}
