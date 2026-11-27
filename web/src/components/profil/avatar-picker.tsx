"use client";

import { useState } from "react";
import {
  Avatar,
  COULEURS_AVATAR,
  couleurParDefaut,
  ICONES_AVATAR,
  type CouleurAvatar,
  type IconeAvatar,
} from "./avatar";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.profil.avatar;
const caseChoix =
  "relative flex items-center justify-center rounded-full outline-offset-2 transition-shadow has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring";

/**
 * Choix de l'avatar (couleur + icône ou initiales), à placer dans le formulaire
 * de profil de social. Envoie `avatar_color` et `avatar_icon` (vide = initiales)
 * avec le formulaire, comme des champs ordinaires.
 */
export function AvatarPicker({
  pseudo,
  couleurInitiale,
  iconeInitiale,
}: {
  pseudo: string;
  couleurInitiale?: CouleurAvatar | null;
  iconeInitiale?: IconeAvatar | null;
}) {
  const [couleur, setCouleur] = useState<CouleurAvatar>(couleurInitiale ?? couleurParDefaut(pseudo || "a"));
  const [icone, setIcone] = useState<IconeAvatar | null>(iconeInitiale ?? null);

  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="text-base font-semibold text-foreground">{textes.titre}</legend>
      <div className="flex items-center gap-4">
        <Avatar pseudo={pseudo || "?"} choix={{ couleur, icone }} taille="lg" />
        <p className="text-sm text-muted-foreground">{textes.aide}</p>
      </div>

      <div>
        <p id="avatar-couleur" className="mb-2 text-sm font-medium text-foreground">
          {textes.couleur}
        </p>
        <div role="radiogroup" aria-labelledby="avatar-couleur" className="flex flex-wrap gap-2">
          {(Object.keys(COULEURS_AVATAR) as CouleurAvatar[]).map((cle) => (
            <label key={cle} className={cn(caseChoix, "size-9 cursor-pointer")} title={COULEURS_AVATAR[cle].nom}>
              <input
                type="radio"
                name="avatar_color"
                value={cle}
                checked={couleur === cle}
                onChange={() => setCouleur(cle)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="size-9 rounded-full border border-border peer-checked:ring-3 peer-checked:ring-primary"
                style={{ backgroundColor: COULEURS_AVATAR[cle].fond }}
              />
              <span className="sr-only">{COULEURS_AVATAR[cle].nom}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <p id="avatar-icone" className="mb-2 text-sm font-medium text-foreground">
          {textes.icone}
        </p>
        <div role="radiogroup" aria-labelledby="avatar-icone" className="flex flex-wrap gap-2">
          <label className={cn(caseChoix, "cursor-pointer")}>
            <input type="radio" name="avatar_icon" value="" checked={icone === null} onChange={() => setIcone(null)} className="peer sr-only" />
            <span className="peer-checked:ring-3 peer-checked:ring-primary rounded-full">
              <Avatar pseudo={pseudo || "?"} choix={{ couleur, icone: null }} taille="md" />
            </span>
            <span className="sr-only">{textes.initiales}</span>
          </label>
          {(Object.keys(ICONES_AVATAR) as IconeAvatar[]).map((cle) => (
            <label key={cle} className={cn(caseChoix, "cursor-pointer")} title={ICONES_AVATAR[cle].nom}>
              <input type="radio" name="avatar_icon" value={cle} checked={icone === cle} onChange={() => setIcone(cle)} className="peer sr-only" />
              <span className="peer-checked:ring-3 peer-checked:ring-primary rounded-full">
                <Avatar pseudo={pseudo || "?"} choix={{ couleur, icone: cle }} taille="md" />
              </span>
              <span className="sr-only">{ICONES_AVATAR[cle].nom}</span>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
