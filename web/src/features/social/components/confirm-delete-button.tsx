"use client";

import { Trash2 } from "lucide-react";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { textesSocial } from "../textes";

type Props = {
  /** Server Action déjà liée à son contenu, ex. supprimerReponse.bind(null, établissement, question, réponse). */
  action: () => Promise<void>;
  libelle: string;
  /** Question posée avant de supprimer (suppression définitive). */
  confirmation: string;
};

/** Bouton « Supprimer » qui demande confirmation avant d'appeler l'action. */
export function ConfirmDeleteButton({ action, libelle, confirmation }: Props) {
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
      <Trash2 aria-hidden className="size-4" />
      {enCours ? textesSocial.suppression.enCours : libelle}
    </Button>
  );
}
