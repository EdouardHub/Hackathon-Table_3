"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { intituleComplet } from "@/lib/data/intitules";
import { poserQuestion, type EtatPublication } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.question;
const ETAT_INITIAL: EtatPublication = { statut: "initial" };

type Props = {
  institutionId: string;
  /** Formations de l'établissement, pour rattacher la question (facultatif). */
  formations: { id: string; name: string }[];
  /** Formation présélectionnée (filtre `?formation=`). */
  formationParDefaut?: string;
};

/** Formulaire « Pose ta question » de l'onglet Social. */
export function QuestionForm({ institutionId, formations, formationParDefaut }: Props) {
  const [etat, publier, enCours] = useActionState(poserQuestion.bind(null, institutionId), ETAT_INITIAL);
  const erreur = etat.statut === "erreur" ? etat : null;

  return (
    <form action={publier} className="flex flex-col gap-4 rounded-2xl border border-border p-5 sm:p-6" noValidate>
      <h2 className="text-xl">{textes.poserTitre}</h2>
      <div className="flex flex-col gap-2">
        <label htmlFor="question" className="text-base font-semibold">
          {textes.poserLabel}
        </label>
        <Textarea
          id="question"
          name="question"
          required
          minLength={10}
          maxLength={1000}
          rows={3}
          defaultValue={erreur?.texte}
          aria-invalid={erreur ? true : undefined}
          aria-describedby="question-aide"
          className="min-h-24 rounded-xl px-3 py-2 text-base md:text-base"
        />
        <p id="question-aide" className="text-sm text-muted-foreground">
          {textes.poserAide}
        </p>
      </div>
      {formations.length > 0 && (
        <div className="flex flex-col gap-2">
          <label htmlFor="formation" className="text-base font-semibold">
            {textes.formationLabel}
          </label>
          <select
            id="formation"
            name="formation"
            defaultValue={formationParDefaut ?? ""}
            className="h-11 rounded-xl border border-input bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-ring"
          >
            <option value="">{textes.toutEtablissement}</option>
            {formations.map((f) => (
              <option key={f.id} value={f.id}>
                {intituleComplet(f.name)}
              </option>
            ))}
          </select>
        </div>
      )}
      {erreur && (
        <p role="alert" className="text-base text-destructive">
          {erreur.message}
        </p>
      )}
      <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
        {enCours ? textes.poserEnCours : textes.poser}
      </Button>
    </form>
  );
}
