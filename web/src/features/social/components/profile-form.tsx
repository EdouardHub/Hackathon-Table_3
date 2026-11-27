"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { enregistrerProfil, type EtatProfil } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.profil;
const ETAT_INITIAL: EtatProfil = { statut: "initial" };

type Props = {
  /** Pseudo actuel ; absent à la création du profil. */
  pseudo?: string;
  /** Vrai si le profil existe déjà : la date de naissance n'est plus demandée. */
  existe: boolean;
  /** Page où revenir après la création du profil (vide = rester ici). */
  suivant: string;
};

/** Création du profil, ou modification du pseudo. */
export function ProfileForm({ pseudo, existe, suivant }: Props) {
  const [etat, enregistrer, enCours] = useActionState(enregistrerProfil, ETAT_INITIAL);
  const erreur = etat.statut === "erreur" ? etat : null;

  return (
    <form action={enregistrer} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="suivant" value={suivant} />

      <div className="flex flex-col gap-2">
        <label htmlFor="pseudo" className="text-base font-semibold">
          {textes.pseudoLabel}
        </label>
        <Input
          id="pseudo"
          name="pseudo"
          required
          minLength={3}
          maxLength={30}
          autoComplete="nickname"
          defaultValue={pseudo}
          aria-invalid={erreur?.champ === "pseudo" ? true : undefined}
          aria-describedby="pseudo-aide"
          className="h-11 rounded-xl px-3 text-base md:text-base"
        />
        <p id="pseudo-aide" className="text-sm text-muted-foreground">
          {textes.pseudoAide}
        </p>
      </div>

      {existe ? (
        <p className="text-sm text-muted-foreground">{textes.naissanceFigee}</p>
      ) : (
        <div className="flex flex-col gap-2">
          <label htmlFor="naissance" className="text-base font-semibold">
            {textes.naissanceLabel}
          </label>
          <Input
            id="naissance"
            name="naissance"
            type="date"
            required
            autoComplete="bday"
            aria-invalid={erreur?.champ === "naissance" ? true : undefined}
            aria-describedby="naissance-aide"
            className="h-11 max-w-56 rounded-xl px-3 text-base md:text-base"
          />
          <p id="naissance-aide" className="text-sm text-muted-foreground">
            {textes.naissanceAide}
          </p>
        </div>
      )}

      {erreur && (
        <p role="alert" className="text-base text-destructive">
          {erreur.message}
        </p>
      )}
      {etat.statut === "enregistre" && (
        <p role="status" className="text-base text-muted-foreground">
          {textes.enregistre}
        </p>
      )}

      <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
        {enCours ? textes.enregistrementEnCours : textes.enregistrer}
      </Button>
    </form>
  );
}
