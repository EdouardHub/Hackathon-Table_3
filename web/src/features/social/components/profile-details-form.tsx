"use client";

import { useActionState, useState } from "react";
import { AvatarPicker } from "@/components/profil/avatar-picker";
import type { CouleurAvatar, IconeAvatar } from "@/components/profil/avatar";
import { classePastille } from "@/components/navigation/onglets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DOMAINES, type IdDomaine } from "@/lib/data/domaines";
import { LIBELLES_NIVEAU, NIVEAUX, type Niveau } from "@/lib/niveaux";
import { cn } from "@/lib/utils";
import { enregistrerDetailsProfil, type EtatDetailsProfil } from "../actions";
import { BIO_MAX, INTERETS_MAX, VILLE_MAX } from "../lib/profil";
import { textesSocial } from "../textes";

const textes = textesSocial.profilDetails;
const ETAT_INITIAL: EtatDetailsProfil = { statut: "initial" };
/** Une pastille de choix : l'entrée est masquée, le focus clavier reste visible sur la pastille. */
const pastille = "cursor-pointer rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring";

type Props = {
  pseudo: string;
  couleur: CouleurAvatar | null;
  icone: IconeAvatar | null;
  niveau: Niveau | null;
  ville: string | null;
  interets: IdDomaine[];
  bio: string | null;
};

/** Profil public : avatar dessiné et infos facultatives (niveau, ville, domaines d'intérêt, bio). */
export function ProfileDetailsForm({ pseudo, couleur, icone, niveau, ville, interets, bio }: Props) {
  const [etat, enregistrer, enCours] = useActionState(enregistrerDetailsProfil, ETAT_INITIAL);
  const [niveauChoisi, setNiveauChoisi] = useState<Niveau | "">(niveau ?? "");
  const [interetsChoisis, setInteretsChoisis] = useState<IdDomaine[]>(interets);
  const [texteBio, setTexteBio] = useState(bio ?? "");
  const plein = interetsChoisis.length >= INTERETS_MAX;

  const basculerInteret = (id: IdDomaine) =>
    setInteretsChoisis((liste) => (liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id]));

  return (
    <form action={enregistrer} className="flex flex-col gap-8">
      <AvatarPicker pseudo={pseudo} couleurInitiale={couleur} iconeInitiale={icone} />

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-base font-semibold">{textes.niveauLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {[...NIVEAUX, ""].map((valeur) => (
            <label key={valeur || "aucun"} className={pastille}>
              <input
                type="radio"
                name="niveau"
                value={valeur}
                checked={niveauChoisi === valeur}
                onChange={() => setNiveauChoisi(valeur as Niveau | "")}
                className="sr-only"
              />
              <span className={classePastille(niveauChoisi === valeur)}>
                {valeur ? LIBELLES_NIVEAU[valeur as Niveau] : textes.niveauAucun}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-base font-semibold">{textes.interetsLabel}</legend>
        <p id="interets-aide" className="-mt-2 text-sm text-muted-foreground">
          {textes.interetsAide(INTERETS_MAX)}
        </p>
        <div className="flex flex-wrap gap-2" aria-describedby="interets-aide">
          {DOMAINES.map((domaine) => {
            const coche = interetsChoisis.includes(domaine.id);
            const bloque = plein && !coche;
            return (
              <label key={domaine.id} className={cn(pastille, bloque && "cursor-not-allowed opacity-50")}>
                <input
                  type="checkbox"
                  name="interets"
                  value={domaine.id}
                  checked={coche}
                  disabled={bloque}
                  onChange={() => basculerInteret(domaine.id)}
                  className="sr-only"
                />
                <span className={classePastille(coche)}>{domaine.nom}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="ville" className="text-base font-semibold">
          {textes.villeLabel}
        </label>
        <Input
          id="ville"
          name="ville"
          maxLength={VILLE_MAX}
          defaultValue={ville ?? ""}
          autoComplete="address-level2"
          aria-describedby="ville-aide"
          className="h-11 max-w-sm rounded-xl px-3 text-base md:text-base"
        />
        <p id="ville-aide" className="text-sm text-muted-foreground">
          {textes.villeAide}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="bio" className="text-base font-semibold">
          {textes.bioLabel}
        </label>
        <Textarea
          id="bio"
          name="bio"
          maxLength={BIO_MAX}
          rows={3}
          value={texteBio}
          onChange={(evenement) => setTexteBio(evenement.target.value)}
          aria-describedby="bio-aide"
          className="min-h-24 rounded-xl px-3 py-2 text-base md:text-base"
        />
        <p id="bio-aide" className="text-sm text-muted-foreground tabular-nums">
          {textes.bioAide(BIO_MAX - texteBio.length)}
        </p>
      </div>

      {etat.statut === "erreur" && (
        <p role="alert" className="text-base text-destructive">
          {etat.message}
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
