"use client";

import { useActionState, useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { EtatChiffres } from "../actions";
import { textesSocial } from "../textes";

const textes = textesSocial.chiffres;
const ETAT_INITIAL: EtatChiffres = { statut: "initial" };

export type QuestionChiffreClient =
  | { cle: string; type: "nombre"; min: number; max: number }
  | { cle: string; type: "choix"; options: string[] };

/**
 * « <Formation> en chiffres », dans « Mon cursus » (D-SOC-09, idée D2) : 3 ou 4 questions factuelles
 * selon le type de formation, sur sa formation actuelle ou précédente. Tout est facultatif.
 */
export function ChiffresFormation({
  action,
  formation,
  questions,
  valeurs,
}: {
  /** enregistrerChiffres.bind(null, programId) */
  action: (precedent: EtatChiffres, formData: FormData) => Promise<EtatChiffres>;
  formation: string;
  questions: QuestionChiffreClient[];
  valeurs: Record<string, string>;
}) {
  const [etat, enregistrer, enCours] = useActionState(action, ETAT_INITIAL);
  const id = useId();
  const dejaRepondu = Object.keys(valeurs).length > 0;

  return (
    <details className="rounded-2xl border border-border p-5 sm:p-6" open={etat.statut === "erreur"}>
      <summary className="cursor-pointer text-base font-semibold">
        {textes.titre(formation)}
        <span className="font-normal text-muted-foreground"> · {dejaRepondu ? textes.enregistrer : textes.ouvrir}</span>
      </summary>
      <form action={enregistrer} className="mt-4 flex flex-col gap-4" noValidate>
        <p className="text-sm text-muted-foreground">
          {textes.intro} {textes.facultatif}
        </p>
        {questions.map((q) => {
          const champ = `${id}-${q.cle}`;
          return (
            <div key={q.cle} className="flex flex-col gap-2">
              <label htmlFor={champ} className="text-base font-semibold">
                {textes.questions[q.cle]}
              </label>
              {q.type === "nombre" ? (
                <Input
                  id={champ}
                  name={q.cle}
                  type="number"
                  inputMode="numeric"
                  min={q.min}
                  max={q.max}
                  defaultValue={valeurs[q.cle] ?? ""}
                  className="h-11 max-w-48 rounded-xl px-3 text-base md:text-base"
                />
              ) : (
                <select
                  id={champ}
                  name={q.cle}
                  defaultValue={valeurs[q.cle] ?? ""}
                  className="h-11 w-full max-w-xs rounded-xl border border-input bg-background px-3 text-base"
                >
                  <option value="">{textes.aucuneReponse}</option>
                  {q.options.map((o) => (
                    <option key={o} value={o}>
                      {textes.options[o] ?? o}
                    </option>
                  ))}
                </select>
              )}
            </div>
          );
        })}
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
          {enCours ? textes.enregistrement : textes.enregistrer}
        </Button>
      </form>
    </details>
  );
}
