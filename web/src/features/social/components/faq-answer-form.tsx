"use client";

import { useActionState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { repondreFaq, type EtatPublication } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.faq;
const ETAT_INITIAL: EtatPublication = { statut: "initial" };

/** Réponse à une question préécrite de la FAQ, pour un étudiant vérifié de l'établissement (D-SOC-06). */
export function FaqAnswerForm({
  institutionId,
  templateId,
  chemin,
}: {
  institutionId: string;
  templateId: string;
  chemin: string;
}) {
  const [etat, publier, enCours] = useActionState(repondreFaq.bind(null, institutionId, templateId, chemin), ETAT_INITIAL);
  const erreur = etat.statut === "erreur" ? etat : null;
  const id = useId();

  return (
    <details className="group" open={Boolean(erreur)}>
      <summary className="inline-flex h-10 cursor-pointer list-none items-center rounded-full border border-border px-4 text-sm font-semibold text-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        {textes.repondre}
      </summary>
      <form action={publier} className="mt-3 flex flex-col gap-3" noValidate>
        <label htmlFor={`${id}-reponse`} className="text-base font-semibold">
          {textes.repondreTitre}
        </label>
        <Textarea
          id={`${id}-reponse`}
          name="reponse"
          required
          minLength={2}
          maxLength={2000}
          rows={4}
          defaultValue={erreur?.texte}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={`${id}-aide`}
          className="min-h-28 rounded-xl px-3 py-2 text-base md:text-base"
        />
        <p id={`${id}-aide`} className="text-sm text-muted-foreground">
          {textes.repondreAide}
        </p>
        {erreur && (
          <p role="alert" className="text-base text-destructive">
            {erreur.message}
          </p>
        )}
        <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
          {enCours ? textes.publication : textes.publier}
        </Button>
      </form>
    </details>
  );
}
