"use client";

import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";
import { classePastille } from "@/components/navigation/onglets";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DOMAINES_ONISEP, type IdDomaineOnisep } from "@/lib/data/domaines";
import { cn } from "@/lib/utils";
import { enregistrerInfosProfil, type EtatInfosProfil } from "../actions";
import { GROUPES_NIVEAUX_ACTUELS, libelleNiveauActuel } from "../lib/niveaux";
import { BIO_MAX, INTERETS_MAX } from "../lib/profil";
import { textesSocial } from "../textes";

const textes = textesSocial.profilInfos;
const lignes = textes.lignes;
const ETAT_INITIAL: EtatInfosProfil = { statut: "initial" };
/** Une pastille de choix : l'entrée est masquée, le focus clavier reste visible sur la pastille. */
const pastille =
  "cursor-pointer rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring";
const lienModifier =
  "shrink-0 rounded-sm text-base font-semibold text-foreground underline underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

type Champ = "niveau" | "interets" | "bio";

type Props = {
  niveau: string | null;
  interets: IdDomaineOnisep[];
  bio: string | null;
  /** Badge tel que le voient les autres (même texte que la carte), ou null s'il n'y en a pas. */
  badge: string | null;
};

/**
 * Une ligne « valeur · Modifier » (maquette B) : le titre et la valeur actuelle ; « Modifier » déplie le champ.
 * Le champ reste dans le formulaire quand la ligne est repliée (masqué), pour que l'envoi garde toutes les valeurs.
 */
function Ligne({
  titre,
  valeur,
  ouvert,
  onBasculer,
  children,
}: {
  titre: string;
  valeur: ReactNode;
  ouvert: boolean;
  onBasculer: () => void;
  children: ReactNode;
}) {
  return (
    <div className="border-t border-border py-5">
      <div className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <p className="text-base font-semibold">{titre}</p>
          {!ouvert && <div className="mt-1 text-base text-pretty text-muted-foreground">{valeur}</div>}
        </div>
        <button type="button" onClick={onBasculer} aria-expanded={ouvert} aria-label={ouvert ? lignes.fermer : lignes.modifierLabel(titre)} className={lienModifier}>
          {ouvert ? lignes.fermer : lignes.modifier}
        </button>
      </div>
      <div hidden={!ouvert} className="mt-4">
        {children}
      </div>
    </div>
  );
}

/** Infos facultatives du profil (privées, D-SOC-07), en lignes modifiables une à une. */
export function ProfileInfosForm({ niveau, interets, bio, badge }: Props) {
  const [ouverts, setOuverts] = useState<Set<Champ>>(() => new Set());
  // Après un enregistrement réussi, toutes les lignes se replient.
  const [etat, enregistrer, enCours] = useActionState(async (precedent: EtatInfosProfil, donnees: FormData) => {
    const resultat = await enregistrerInfosProfil(precedent, donnees);
    if (resultat.statut === "enregistre") setOuverts(new Set());
    return resultat;
  }, ETAT_INITIAL);
  const [niveauChoisi, setNiveauChoisi] = useState<string>(niveau ?? "");
  const [interetsChoisis, setInteretsChoisis] = useState<IdDomaineOnisep[]>(interets);
  const [texteBio, setTexteBio] = useState(bio ?? "");
  const plein = interetsChoisis.length >= INTERETS_MAX;

  const basculer = (champ: Champ) =>
    setOuverts((actuels) => {
      const suivants = new Set(actuels);
      if (suivants.has(champ)) suivants.delete(champ);
      else suivants.add(champ);
      return suivants;
    });
  const basculerInteret = (id: IdDomaineOnisep) =>
    setInteretsChoisis((liste) => (liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id]));
  const nomsInterets = DOMAINES_ONISEP.filter((d) => interetsChoisis.includes(d.id)).map((d) => d.nom);

  return (
    <form action={enregistrer} className="flex flex-col">
      <Ligne
        titre={textes.niveauLabel}
        valeur={niveauChoisi ? libelleNiveauActuel(niveauChoisi) : textes.carte.aucuneInfo}
        ouvert={ouverts.has("niveau")}
        onBasculer={() => basculer("niveau")}
      >
        {/* Menu groupé, comme « Mon cursus » : Seconde, Première, Terminale, L1… M2, BUT, BTS, prépa, santé… */}
        <label htmlFor="niveau" className="sr-only">
          {textes.niveauLabel}
        </label>
        <select
          id="niveau"
          name="niveau"
          value={niveauChoisi}
          onChange={(evenement) => setNiveauChoisi(evenement.target.value)}
          className="h-11 w-full max-w-sm rounded-xl border border-input bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <option value="">{textes.niveauAucun}</option>
          {/* Ancienne valeur (lycee, prepa…) : gardée tant que l'utilisateur n'en choisit pas une autre. */}
          {niveau && !GROUPES_NIVEAUX_ACTUELS.some((g) => (g.niveaux as readonly string[]).includes(niveau)) && (
            <option value={niveau}>{libelleNiveauActuel(niveau)}</option>
          )}
          {GROUPES_NIVEAUX_ACTUELS.map((groupe) => (
            <optgroup key={groupe.libelle} label={groupe.libelle}>
              {groupe.niveaux.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </Ligne>

      <Ligne
        titre={textes.interetsLabel}
        valeur={
          nomsInterets.length > 0
            ? `${nomsInterets.join(" · ")} ${lignes.interetsResume(nomsInterets.length, INTERETS_MAX)}`
            : textes.carte.interetsVides
        }
        ouvert={ouverts.has("interets")}
        onBasculer={() => basculer("interets")}
      >
        <fieldset>
          <legend className="mb-3 text-sm text-muted-foreground">{textes.interetsAide(INTERETS_MAX)}</legend>
          <div className="flex flex-wrap gap-2">
            {DOMAINES_ONISEP.map((domaine) => {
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
      </Ligne>

      <Ligne
        titre={textes.bioLabel}
        valeur={<span className="line-clamp-2">{texteBio.trim() || textes.carte.bioVide}</span>}
        ouvert={ouverts.has("bio")}
        onBasculer={() => basculer("bio")}
      >
        <label htmlFor="bio" className="sr-only">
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
        <p id="bio-aide" className="mt-2 text-sm text-muted-foreground tabular-nums">
          {textes.bioAide(BIO_MAX - texteBio.length)}
        </p>
      </Ligne>

      {/* Le badge se règle dans « Mon cursus » : simple lien, comme sur la maquette B. */}
      <div className="flex items-start justify-between gap-6 border-y border-border py-5">
        <div className="min-w-0">
          <p className="text-base font-semibold">{lignes.badge}</p>
          <p className="mt-1 text-base text-pretty text-muted-foreground">{badge ?? lignes.badgeVide}</p>
        </div>
        <Link href="/profil?onglet=cursus" className={lienModifier}>
          {lignes.badgeAction}
        </Link>
      </div>

      {(ouverts.size > 0 || etat.statut !== "initial") && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-5">
          {ouverts.size > 0 && (
            <Button type="submit" disabled={enCours} className="h-11 px-5 text-base font-semibold">
              {enCours ? textes.enregistrementEnCours : textes.enregistrer}
            </Button>
          )}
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
        </div>
      )}
    </form>
  );
}
