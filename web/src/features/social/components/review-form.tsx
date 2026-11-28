"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { enregistrerAvis, type EtatAvis } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.avis;
const ETAT_INITIAL: EtatAvis = { statut: "initial" };
const NOTES = [1, 2, 3, 4, 5] as const;
type Critere = "atmosphere" | "teaching" | "support" | "campus";

type Props = {
  institutionId: string;
  /** Avis existant à modifier, ou absent pour un premier avis. */
  avis?: { notes: Record<Critere, number>; comment: string | null };
};

/**
 * Formulaire d'avis : 4 critères notés de 1 à 5 (boutons radio en pilules) et un commentaire court.
 * Champs contrôlés : après l'envoi, React remet un formulaire non contrôlé à ses valeurs de départ,
 * et l'avis modifié réapparaissait avec les anciennes notes alors qu'il était bien enregistré.
 */
export function ReviewForm({ institutionId, avis }: Props) {
  const [etat, enregistrer, enCours] = useActionState(enregistrerAvis.bind(null, institutionId), ETAT_INITIAL);
  const [notes, setNotes] = useState<Partial<Record<Critere, number>>>(avis?.notes ?? {});
  const [commentaire, setCommentaire] = useState(avis?.comment ?? "");

  return (
    <form action={enregistrer} className="flex flex-col gap-6 rounded-2xl border border-border p-5 sm:p-6">
      {textes.criteres.map((critere) => (
        <fieldset key={critere.id} className="flex flex-col gap-2">
          <legend className="text-base font-semibold">{critere.nom}</legend>
          <p className="text-sm text-muted-foreground">{critere.description}</p>
          <div className="flex flex-wrap gap-2">
            {NOTES.map((n) => (
              <label key={n} className="cursor-pointer">
                <input
                  type="radio"
                  name={critere.id}
                  value={n}
                  required
                  checked={notes[critere.id as Critere] === n}
                  onChange={() => setNotes((courantes) => ({ ...courantes, [critere.id]: n }))}
                  aria-label={textes.note(n)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "flex size-11 items-center justify-center rounded-full border border-border text-base font-semibold tabular-nums transition-colors",
                    "peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring hover:bg-muted",
                  )}
                >
                  {n}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="flex flex-col gap-2">
        <label htmlFor="commentaire" className="text-base font-semibold">
          {textes.commentaireLabel}
        </label>
        <Textarea
          id="commentaire"
          name="commentaire"
          maxLength={500}
          rows={3}
          value={commentaire}
          onChange={(evenement) => setCommentaire(evenement.target.value)}
          aria-describedby="commentaire-aide"
          className="min-h-24 rounded-xl px-3 py-2 text-base md:text-base"
        />
        <p id="commentaire-aide" className="text-sm text-muted-foreground">
          {textes.commentaireAide}
        </p>
      </div>

      {etat.statut === "erreur" && (
        <p role="alert" className="text-base text-destructive">
          {etat.message}
        </p>
      )}
      {etat.statut === "enregistre" && (
        <p role="status" className="text-base text-muted-foreground">
          {textes.publie}
        </p>
      )}

      <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
        {enCours ? textes.publicationEnCours : avis ? textes.publierModifie : textes.publier}
      </Button>
    </form>
  );
}
