"use client";

import { BadgeCheck } from "lucide-react";
import { useActionState, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { intituleComplet } from "@/lib/data/intitules";
import type { EtatCursus } from "../actions";
import type { GROUPES_NIVEAUX } from "../lib/niveaux";
import { etablissementCourt, formationCourte } from "../lib/badge-court";
import { textesSocial } from "../textes";

const textes = textesSocial.cursus;
const ETAT_INITIAL: EtatCursus = { statut: "initial" };
const classeChamp =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-ring";

export type GroupeFormations = { libelle: string; formations: { id: string; nom: string }[] };

type Props = {
  /** enregistrerCursus.bind(null, affiliationId) */
  action: (precedent: EtatCursus, formData: FormData) => Promise<EtatCursus>;
  etablissement: string;
  /** Abréviation de l'établissement, prioritaire dans le badge. */
  abreviation: string | null;
  groupes: GroupeFormations[];
  /** Niveaux rangés par famille (licence, master, santé…). */
  niveaux: typeof GROUPES_NIVEAUX;
  annees: number[];
  valeurs: {
    programId: string | null;
    level: string | null;
    promoYear: number | null;
    showProgram: boolean;
    showLevel: boolean;
    showPromo: boolean;
  };
};

/** « Mon cursus » sur /profil : formation, niveau et promo déclarés, affichés dans le badge. */
export function CursusPanel({ action, etablissement, abreviation, groupes, niveaux, annees, valeurs }: Props) {
  const [etat, enregistrer, enCours] = useActionState(action, ETAT_INITIAL);
  const id = useId();
  const [formation, setFormation] = useState(valeurs.programId ?? "");
  const [niveau, setNiveau] = useState(valeurs.level ?? "");
  const [promo, setPromo] = useState(valeurs.promoYear ? String(valeurs.promoYear) : "");
  // La promo s'affiche par défaut dès qu'on la renseigne (décision de Nassim, 28/11).
  const [afficher, setAfficher] = useState({
    formation: valeurs.showProgram,
    niveau: valeurs.showLevel,
    promo: valeurs.promoYear ? valeurs.showPromo : true,
  });

  const nomFormation = groupes.flatMap((g) => g.formations).find((f) => f.id === formation)?.nom;
  const apercu = [
    textesSocial.badge.verifie,
    etablissementCourt(etablissement, abreviation),
    afficher.formation && nomFormation ? formationCourte(nomFormation) : undefined,
    afficher.niveau ? niveau || undefined : undefined,
    afficher.promo && promo ? textesSocial.badge.promo(Number(promo)) : undefined,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section aria-labelledby={`${id}-titre`} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <h2 id={`${id}-titre`} className="text-2xl">
          {textes.titre}
        </h2>
        <p className="text-base text-muted-foreground">{textes.intro(etablissement)}</p>
      </div>
      <form action={enregistrer} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor={`${id}-formation`} className="text-base font-semibold">
            {textes.formationLabel}
          </label>
          <select
            id={`${id}-formation`}
            name="formation"
            value={formation}
            onChange={(e) => setFormation(e.target.value)}
            className={classeChamp}
          >
            <option value="">{textes.formationVide}</option>
            {groupes.map((groupe) => (
              <optgroup key={groupe.libelle} label={groupe.libelle}>
                {groupe.formations.map((f) => (
                  <option key={f.id} value={f.id}>
                    {intituleComplet(f.nom)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-niveau`} className="text-base font-semibold">
              {textes.niveauLabel}
            </label>
            <select
              id={`${id}-niveau`}
              name="niveau"
              value={niveau}
              onChange={(e) => setNiveau(e.target.value)}
              className={classeChamp}
            >
              <option value="">{textes.niveauVide}</option>
              {niveaux.map((groupe) => (
                <optgroup key={groupe.libelle} label={groupe.libelle}>
                  {groupe.niveaux.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={`${id}-promo`} className="text-base font-semibold">
              {textes.promoLabel}
            </label>
            <select
              id={`${id}-promo`}
              name="promo"
              value={promo}
              onChange={(e) => setPromo(e.target.value)}
              className={classeChamp}
            >
              <option value="">{textes.promoVide}</option>
              {annees.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-base font-semibold">{textes.afficherLabel}</legend>
          {(
            [
              ["formation", "afficherFormation", textes.afficherFormation],
              ["niveau", "afficherNiveau", textes.afficherNiveau],
              ["promo", "afficherPromo", textes.afficherPromo],
            ] as const
          ).map(([cle, nom, libelle]) => (
            <label key={cle} className="flex min-h-10 cursor-pointer items-center gap-3 text-base">
              <input
                type="checkbox"
                name={nom}
                checked={afficher[cle]}
                onChange={(e) => setAfficher((a) => ({ ...a, [cle]: e.target.checked }))}
                className="size-4 accent-primary"
              />
              {libelle}
            </label>
          ))}
        </fieldset>
        <div className="flex flex-col gap-1.5 rounded-2xl bg-muted p-4">
          <span className="text-sm font-semibold text-muted-foreground">{textes.apercu}</span>
          <span className="inline-flex items-start gap-1.5 text-sm font-semibold text-accent-foreground">
            <BadgeCheck aria-hidden className="mt-0.5 size-4 shrink-0" />
            {apercu}
          </span>
        </div>
        {etat.statut === "erreur" && (
          <p role="alert" className="text-base text-destructive">
            {etat.message}
          </p>
        )}
        {etat.statut === "enregistre" && (
          <p role="status" className="text-base">
            {textes.enregistre}
          </p>
        )}
        <Button type="submit" disabled={enCours} className="h-11 self-start px-5 text-base font-semibold">
          {enCours ? textes.enCours : textes.enregistrer}
        </Button>
      </form>
    </section>
  );
}
