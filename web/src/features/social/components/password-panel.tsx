"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { changerMotDePasse, type EtatChangementMotDePasse } from "../actions";
import { textesSocial } from "../textes";
import { PasswordInput } from "./password-input";

const textes = textesSocial.profil;
const ETAT_INITIAL: EtatChangementMotDePasse = { statut: "initial" };

/** Section « Mot de passe » du profil : définir un mot de passe (comptes créés sans) ou le changer. */
export function PasswordPanel({ email }: { email: string | null }) {
  const [etat, enregistrer, enCours] = useActionState(changerMotDePasse, ETAT_INITIAL);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border p-6">
      <h2 className="text-xl">{textes.motDePasseTitre}</h2>
      <p className="text-base text-muted-foreground">{textes.motDePasseIntro}</p>
      <form action={enregistrer} className="flex flex-col gap-4" noValidate>
        {/* Aide les gestionnaires de mots de passe à associer le mot de passe à la bonne adresse. */}
        {email && <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />}
        <div className="flex flex-col gap-2">
          <label htmlFor="nouveau-motdepasse" className="text-base font-semibold">
            {textes.nouveauMotDePasse}
          </label>
          <PasswordInput
            id="nouveau-motdepasse"
            name="motdepasse"
            required
            minLength={8}
            autoComplete="new-password"
            aria-describedby="nouveau-motdepasse-aide"
            aria-invalid={etat.statut === "erreur" || undefined}
          />
          <p id="nouveau-motdepasse-aide" className="text-sm text-muted-foreground">
            {textes.motDePasseAide}
          </p>
        </div>
        {etat.statut === "erreur" && (
          <p role="alert" className="text-base text-destructive">
            {etat.message}
          </p>
        )}
        {etat.statut === "enregistre" && (
          <p role="status" className="text-base text-muted-foreground">
            {textes.motDePasseEnregistre}
          </p>
        )}
        <Button type="submit" variant="outline" disabled={enCours} className="h-11 self-start px-5 text-base">
          {enCours ? textes.motDePasseEnCours : textes.enregistrerMotDePasse}
        </Button>
      </form>
    </section>
  );
}
