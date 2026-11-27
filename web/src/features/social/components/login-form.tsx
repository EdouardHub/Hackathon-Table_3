"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { envoyerLienConnexion, type EtatConnexion } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.connexion;
const ETAT_INITIAL: EtatConnexion = { statut: "initial" };

/** Formulaire « recevoir mon lien de connexion ». */
export function LoginForm({ suivant, erreurInitiale }: { suivant: string; erreurInitiale?: string }) {
  const [etat, envoyer, enCours] = useActionState(envoyerLienConnexion, ETAT_INITIAL);
  // Permet de revenir au formulaire après un envoi, pour corriger l'adresse.
  const [masquerConfirmation, setMasquerConfirmation] = useState(false);

  if (etat.statut === "envoye" && !masquerConfirmation) {
    return (
      <div role="status" className="flex flex-col gap-4 rounded-2xl border border-border bg-muted p-6">
        <h2 className="text-xl">{textes.envoyeTitre}</h2>
        <p className="text-base text-muted-foreground">{textes.envoye(etat.email)}</p>
        <Button variant="outline" className="h-11 self-start px-5 text-base" onClick={() => setMasquerConfirmation(true)}>
          {textes.autreAdresse}
        </Button>
      </div>
    );
  }

  const message = etat.statut === "erreur" ? etat.message : erreurInitiale;
  const emailParDefaut = etat.statut === "initial" ? "" : etat.email;

  return (
    <form
      action={(formData) => {
        setMasquerConfirmation(false);
        envoyer(formData);
      }}
      className="flex flex-col gap-5"
      noValidate
    >
      <input type="hidden" name="suivant" value={suivant} />
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-base font-semibold">
          {textes.emailLabel}
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          defaultValue={emailParDefaut}
          aria-invalid={message ? true : undefined}
          aria-describedby="email-aide email-erreur"
          className="h-11 rounded-xl px-3 text-base md:text-base"
        />
        <p id="email-aide" className="text-sm text-muted-foreground">
          {textes.emailAide}
        </p>
      </div>
      {message && (
        <p id="email-erreur" role="alert" className="text-base text-destructive">
          {message}
        </p>
      )}
      <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
        {enCours ? textes.envoiEnCours : textes.envoyer}
      </Button>
    </form>
  );
}
