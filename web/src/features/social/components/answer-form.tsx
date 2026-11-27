"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { repondre, type EtatPublication } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.question;
const ETAT_INITIAL: EtatPublication = { statut: "initial" };

/** Formulaire de réponse, affiché seulement aux étudiants vérifiés de l'établissement. */
export function AnswerForm({ institutionId, questionId }: { institutionId: string; questionId: string }) {
  const [etat, publier, enCours] = useActionState(repondre.bind(null, institutionId, questionId), ETAT_INITIAL);
  const erreur = etat.statut === "erreur" ? etat : null;

  return (
    <form action={publier} className="flex flex-col gap-4 rounded-2xl border border-border p-5 sm:p-6" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="reponse" className="text-base font-semibold">
          {textes.repondreTitre}
        </label>
        <Textarea
          id="reponse"
          name="reponse"
          required
          minLength={2}
          maxLength={2000}
          rows={4}
          defaultValue={erreur?.texte}
          aria-invalid={erreur ? true : undefined}
          aria-describedby="reponse-aide"
          className="min-h-28 rounded-xl px-3 py-2 text-base md:text-base"
        />
        <p id="reponse-aide" className="text-sm text-muted-foreground">
          {textes.repondreAide}
        </p>
      </div>
      {erreur && (
        <p role="alert" className="text-base text-destructive">
          {erreur.message}
        </p>
      )}
      <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
        {enCours ? textes.repondreEnCours : textes.repondre}
      </Button>
    </form>
  );
}
