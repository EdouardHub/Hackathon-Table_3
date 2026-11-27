"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { enregistrerProfil, type EtatProfil } from "../actions";
import { textesSocial } from "../textes";
import { PasswordInput } from "./password-input";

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
  // Champ contrôlé : on sait si le pseudo a changé, et il n'est pas vidé après l'envoi.
  const [valeurPseudo, setValeurPseudo] = useState(pseudo ?? "");
  const pseudoModifie = valeurPseudo.trim() !== (pseudo ?? "");
  // Profil existant : le bouton ne sert qu'à changer de pseudo, il reste grisé tant qu'il n'y a rien à modifier.
  const desactive = enCours || (existe && !pseudoModifie);
  const libelle = existe
    ? enCours ? textes.modificationEnCours : textes.modifierPseudo
    : enCours ? textes.enregistrementEnCours : textes.enregistrer;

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
          value={valeurPseudo}
          onChange={(evenement) => setValeurPseudo(evenement.target.value)}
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

      {!existe && (
        <div className="flex flex-col gap-2">
          <label htmlFor="motdepasse" className="text-base font-semibold">
            {textes.motDePasseLabel}
          </label>
          <PasswordInput
            id="motdepasse"
            name="motdepasse"
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={erreur?.champ === "motdepasse" ? true : undefined}
            aria-describedby="motdepasse-aide"
          />
          <p id="motdepasse-aide" className="text-sm text-muted-foreground">
            {textes.motDePasseAide}
          </p>
        </div>
      )}

      {erreur && (
        <p role="alert" className="text-base text-destructive">
          {erreur.message}
        </p>
      )}
      {etat.statut === "enregistre" && !pseudoModifie && (
        <p role="status" className="text-base text-muted-foreground">
          {existe ? textes.pseudoModifie : textes.enregistre}
        </p>
      )}

      <Button type="submit" disabled={desactive} className="h-11 self-start px-5 text-base font-semibold">
        {libelle}
      </Button>
    </form>
  );
}
