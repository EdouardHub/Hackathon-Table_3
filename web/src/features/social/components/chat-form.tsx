"use client";

import { useActionState, useId, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { EtatPublication } from "../actions";

const ETAT_INITIAL: EtatPublication = { statut: "initial" };

type Props = {
  /** Server Action déjà liée à sa discussion, ex. envoyerMessageCanal.bind(null, institutionId). */
  action: (precedent: EtatPublication, formData: FormData) => Promise<EtatPublication>;
  textes: { label: string; aide: string; envoyer: string; envoiEnCours: string };
  maxLength: number;
};

/** Zone d'envoi d'une discussion (Canal, messages privés). Entrée envoie, Maj + Entrée passe à la ligne. */
export function ChatForm({ action, textes, maxLength }: Props) {
  const [etat, envoyer, enCours] = useActionState(action, ETAT_INITIAL);
  const erreur = etat.statut === "erreur" ? etat : null;
  const formulaire = useRef<HTMLFormElement>(null);
  const id = useId();

  return (
    <form ref={formulaire} action={envoyer} className="flex flex-col gap-2" noValidate>
      <label htmlFor={`${id}-message`} className="sr-only">
        {textes.label}
      </label>
      <div className="flex items-end gap-2">
        <Textarea
          id={`${id}-message`}
          name="message"
          required
          maxLength={maxLength}
          rows={2}
          placeholder={textes.label}
          defaultValue={erreur?.texte}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={`${id}-aide`}
          onKeyDown={(evenement) => {
            if (evenement.key === "Enter" && !evenement.shiftKey && !evenement.nativeEvent.isComposing) {
              evenement.preventDefault();
              if (!enCours) formulaire.current?.requestSubmit();
            }
          }}
          className="min-h-14 flex-1 rounded-xl px-3 py-2 text-base md:text-base"
        />
        <Button type="submit" disabled={enCours} className="h-11 px-5 text-base font-semibold">
          {enCours ? textes.envoiEnCours : textes.envoyer}
        </Button>
      </div>
      <p id={`${id}-aide`} className="text-sm text-muted-foreground">
        {textes.aide}
      </p>
      {erreur && (
        <p role="alert" className="text-base text-destructive">
          {erreur.message}
        </p>
      )}
    </form>
  );
}
