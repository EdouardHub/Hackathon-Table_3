"use client";

import Form from "next/form";
import type { CritereClassement } from "@/lib/data/classement";
import { t } from "@/lib/textes";

const textes = t.classement;
/** Même ordre que `CRITERES_CLASSEMENT` (lib/data/classement.ts), sans importer ce module serveur ici. */
const CRITERES = Object.keys(textes.criteres) as CritereClassement[];

/** Menu déroulant du critère : le choix recharge la page avec `?critere=` (bouton visible sans JavaScript). */
export function ChoixCritere({ actif }: { actif: CritereClassement }) {
  return (
    <Form action="/classement" scroll={false} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <label htmlFor="critere" className="text-sm font-semibold text-muted-foreground">
        {textes.critere}
      </label>
      <select
        id="critere"
        name="critere"
        defaultValue={actif}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="h-11 rounded-full border border-input bg-background px-4 text-base font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {CRITERES.map((critere) => (
          <option key={critere} value={critere}>
            {textes.criteres[critere]}
          </option>
        ))}
      </select>
      <noscript>
        <button type="submit" className="h-11 rounded-full border border-input px-4 text-base font-semibold">
          {textes.appliquer}
        </button>
      </noscript>
    </Form>
  );
}
