"use client";

import { useActionState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ajouterFormationPrecedente,
  chercherFormationPrecedente,
  retirerFormationPrecedente,
  type EtatAjoutFormation,
  type EtatRechercheFormation,
} from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.anciens;
const RECHERCHE_INITIALE: EtatRechercheFormation = { statut: "initial" };
const AJOUT_INITIAL: EtatAjoutFormation = { statut: "initial" };

type Precedente = { id: string; programName: string; institutionName: string; exitYear: number | null };

/**
 * « Avant cette formation », dans « Mon cursus » (D-SOC-09) : l'étudiant vérifié déclare sa ou ses
 * formations précédentes, choisies dans le catalogue. Elles servent à « Où vont les anciens ».
 */
export function FormationsPrecedentes({
  affiliationId,
  etablissement,
  precedentes,
  annees,
}: {
  affiliationId: string;
  etablissement: string;
  precedentes: Precedente[];
  annees: number[];
}) {
  const [recherche, chercher, rechercheEnCours] = useActionState(chercherFormationPrecedente, RECHERCHE_INITIALE);
  const [ajout, ajouter, ajoutEnCours] = useActionState(ajouterFormationPrecedente.bind(null, affiliationId), AJOUT_INITIAL);
  const id = useId();
  const plein = precedentes.length >= 3;

  return (
    <section aria-labelledby={`${id}-titre`} className="flex flex-col gap-4 rounded-2xl border border-border p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h3 id={`${id}-titre`} className="text-lg">
          {textes.titre}
        </h3>
        <p className="text-sm text-muted-foreground">{textes.intro(etablissement)}</p>
      </div>

      {precedentes.length === 0 ? (
        <p className="text-base text-muted-foreground">{textes.aucune}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {precedentes.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted px-4 py-3">
              <span className="text-base">
                <span className="font-semibold">{p.programName}</span>
                {p.institutionName && ` · ${p.institutionName}`}
                {p.exitYear && <span className="text-muted-foreground"> · {textes.sortie(p.exitYear)}</span>}
              </span>
              <form action={retirerFormationPrecedente.bind(null, p.id)}>
                <Button type="submit" variant="outline" className="h-10 px-4 text-sm font-semibold">
                  {textes.retirer}
                </Button>
              </form>
            </li>
          ))}
        </ul>
      )}

      {!plein && (
        <>
          <form action={chercher} className="flex flex-col gap-2" noValidate>
            <label htmlFor={`${id}-recherche`} className="text-base font-semibold">
              {textes.rechercheLabel}
            </label>
            <div className="flex flex-wrap gap-2">
              <Input
                id={`${id}-recherche`}
                name="recherche"
                defaultValue={recherche.statut === "initial" ? "" : recherche.texte}
                aria-describedby={`${id}-recherche-aide`}
                className="h-11 min-w-0 flex-1 rounded-xl px-3 text-base md:text-base"
              />
              <Button type="submit" variant="outline" disabled={rechercheEnCours} className="h-11 px-5 text-base font-semibold">
                {rechercheEnCours ? textes.rechercheEnCours : textes.chercher}
              </Button>
            </div>
            <p id={`${id}-recherche-aide`} className="text-sm text-muted-foreground">
              {textes.rechercheAide}
            </p>
            {recherche.statut === "erreur" && (
              <p role="alert" className="text-base text-destructive">
                {recherche.message}
              </p>
            )}
          </form>

          {recherche.statut === "resultats" &&
            (recherche.resultats.length === 0 ? (
              <p className="text-base text-muted-foreground">{textes.aucunResultat}</p>
            ) : (
              <form action={ajouter} className="flex flex-col gap-3">
                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-1 text-base font-semibold">{textes.choixLabel}</legend>
                  {recherche.resultats.map((r) => (
                    <label key={r.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 has-checked:border-primary">
                      <input type="radio" name="formation" value={r.id} required className="mt-1 size-4 accent-primary" />
                      <span className="text-base">
                        <span className="font-semibold">{r.nom}</span>
                        <span className="text-muted-foreground"> · {r.etablissement}</span>
                      </span>
                    </label>
                  ))}
                </fieldset>
                <div className="flex flex-col gap-2">
                  <label htmlFor={`${id}-annee`} className="text-base font-semibold">
                    {textes.anneeLabel}
                  </label>
                  <select
                    id={`${id}-annee`}
                    name="annee"
                    defaultValue=""
                    className="h-11 w-full max-w-xs rounded-xl border border-input bg-background px-3 text-base"
                  >
                    <option value="">{textes.anneeAucune}</option>
                    {annees.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                {ajout.statut === "erreur" && (
                  <p role="alert" className="text-base text-destructive">
                    {ajout.message}
                  </p>
                )}
                <Button type="submit" disabled={ajoutEnCours} className="h-11 self-start px-5 text-base font-semibold">
                  {ajoutEnCours ? textes.ajoutEnCours : textes.ajouter}
                </Button>
              </form>
            ))}
          {ajout.statut === "ajoute" && (
            <p role="status" className="text-base">
              {textes.ajoute}
            </p>
          )}
        </>
      )}
    </section>
  );
}
