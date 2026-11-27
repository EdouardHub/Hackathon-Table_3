"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { EtatDemandeContact } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.messages;
const ETAT_INITIAL: EtatDemandeContact = { statut: "initial" };

/** Premier message d'une demande de contact (le seul que l'étudiant voit avant d'accepter). */
export function ContactRequestForm({
  action,
}: {
  /** demanderContact.bind(null, institutionId, destinataireId) */
  action: (precedent: EtatDemandeContact, formData: FormData) => Promise<EtatDemandeContact>;
}) {
  const [etat, envoyer, enCours] = useActionState(action, ETAT_INITIAL);
  const erreur = etat.statut === "erreur" ? etat : null;

  return (
    <form action={envoyer} className="flex flex-col gap-4 rounded-2xl border border-border p-5 sm:p-6" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="message-demande" className="text-base font-semibold">
          {textes.messageDemandeLabel}
        </label>
        <Textarea
          id="message-demande"
          name="message"
          required
          minLength={10}
          maxLength={500}
          rows={4}
          defaultValue={erreur?.texte}
          aria-invalid={erreur ? true : undefined}
          aria-describedby="message-demande-aide"
          className="min-h-28 rounded-xl px-3 py-2 text-base md:text-base"
        />
        <p id="message-demande-aide" className="text-sm text-muted-foreground">
          {textes.messageDemandeAide}
        </p>
      </div>
      {erreur && (
        <p role="alert" className="text-base text-destructive">
          {erreur.message}
        </p>
      )}
      <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
        {enCours ? textes.envoiEnCours : textes.envoyerDemande}
      </Button>
    </form>
  );
}
