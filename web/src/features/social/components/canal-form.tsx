"use client";

import { useActionState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { envoyerMessageCanal, type EtatPublication } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.canal;
const ETAT_INITIAL: EtatPublication = { statut: "initial" };

/** Zone d'envoi du Canal. Entrée envoie, Maj + Entrée passe à la ligne. */
export function CanalForm({ institutionId }: { institutionId: string }) {
  const [etat, envoyer, enCours] = useActionState(envoyerMessageCanal.bind(null, institutionId), ETAT_INITIAL);
  const erreur = etat.statut === "erreur" ? etat : null;
  const formulaire = useRef<HTMLFormElement>(null);

  return (
    <form ref={formulaire} action={envoyer} className="flex flex-col gap-2" noValidate>
      <label htmlFor="message-canal" className="sr-only">
        {textes.messageLabel}
      </label>
      <div className="flex items-end gap-2">
        <Textarea
          id="message-canal"
          name="message"
          required
          maxLength={500}
          rows={2}
          placeholder={textes.messageLabel}
          defaultValue={erreur?.texte}
          aria-invalid={erreur ? true : undefined}
          aria-describedby="message-canal-aide"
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
      <p id="message-canal-aide" className="text-sm text-muted-foreground">
        {textes.messageAide}
      </p>
      {erreur && (
        <p role="alert" className="text-base text-destructive">
          {erreur.message}
        </p>
      )}
    </form>
  );
}
