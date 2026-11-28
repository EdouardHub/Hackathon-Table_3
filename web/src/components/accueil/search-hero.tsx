"use client";

import { BuildingIcon, GraduationCapIcon, MapPinIcon, SearchIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { FriseNiveau } from "./frise-niveau";
import { useNiveau } from "./niveau-context";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { exemplesPourNiveau, suggestions, type Suggestion, type TypeSuggestion } from "@/lib/mock/accueil";
import type { Niveau } from "@/lib/niveaux";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const ORDRE_TYPES: TypeSuggestion[] = ["formation", "ecole", "ville"];
const MAX_PAR_TYPE = 4;
const ICONES = { formation: GraduationCapIcon, ecole: BuildingIcon, ville: MapPinIcon };

function normaliser(texte: string) {
  return texte.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** Suggestions qui contiennent tous les mots tapés, celles du niveau choisi en premier. */
function chercherSuggestions(requete: string, niveau: Niveau | null) {
  const mots = normaliser(requete).split(/\s+/).filter(Boolean);
  if (mots.length === 0) return [];
  const trouvees = suggestions.filter((s) => {
    const texte = normaliser(`${s.libelle} ${s.detail}`);
    return mots.every((mot) => texte.includes(mot));
  });
  if (niveau) trouvees.sort((a, b) => Number(b.niveaux.includes(niveau)) - Number(a.niveaux.includes(niveau)));
  return ORDRE_TYPES.flatMap((type) => trouvees.filter((s) => s.type === type).slice(0, MAX_PAR_TYPE));
}

/** Texte d'exemple qui change toutes les 3 s (fixe si les animations sont réduites). */
function useExempleTournant(niveau: Niveau | null, actif: boolean) {
  const reduit = usePrefersReducedMotion();
  const [etat, setEtat] = useState({ niveau, index: 0 });
  const index = etat.niveau === niveau ? etat.index : 0;

  useEffect(() => {
    if (reduit || !actif) return;
    const minuteur = window.setInterval(
      () => setEtat((e) => ({ niveau, index: (e.niveau === niveau ? e.index : 0) + 1 })),
      3000,
    );
    return () => window.clearInterval(minuteur);
  }, [niveau, reduit, actif]);

  const exemples = exemplesPourNiveau(niveau);
  return { exemple: exemples[index % exemples.length], cle: `${niveau ?? "tous"}-${index}`, reduit };
}

export function SearchHero() {
  const router = useRouter();
  const { niveau } = useNiveau();
  const idListe = useId();
  const [requete, setRequete] = useState("");
  const [ouvert, setOuvert] = useState(false);
  const [actif, setActif] = useState(-1);

  const resultats = useMemo(() => chercherSuggestions(requete, niveau), [requete, niveau]);
  const { exemple, cle, reduit } = useExempleTournant(niveau, requete === "");
  const listeVisible = ouvert && requete.trim() !== "";

  function aller(suggestion?: Suggestion) {
    const q = suggestion?.libelle ?? requete.trim();
    setOuvert(false);
    router.push(routes.recherche({ q: q || undefined, type: suggestion?.type, niveau: niveau ?? undefined }));
  }

  function surEnvoi(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    aller(actif >= 0 ? resultats[actif] : undefined);
  }

  function surTouche(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (resultats.length === 0) return;
      event.preventDefault();
      setOuvert(true);
      const pas = event.key === "ArrowDown" ? 1 : -1;
      // -1 = le champ lui-même ; on boucle champ → suggestions → champ.
      setActif((i) => {
        const suivant = i + pas;
        if (suivant >= resultats.length) return -1;
        if (suivant < -1) return resultats.length - 1;
        return suivant;
      });
    } else if (event.key === "Escape") {
      if (listeVisible) {
        event.preventDefault();
        setOuvert(false);
        setActif(-1);
      } else if (requete) {
        setRequete("");
      }
    }
  }

  const idOption = (i: number) => `${idListe}-option-${i}`;

  return (
    <section aria-labelledby="titre-accueil" className="pt-14 pb-12 md:pt-20 md:pb-16">
      {/* Même largeur et mêmes marges que les sections du dessous : le texte s'aligne sur « Explorer par domaine ». */}
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start px-4 text-left sm:px-6">
        <h1
          id="titre-accueil"
          className="max-w-[18ch] text-4xl leading-[1.02] font-extrabold tracking-tight text-balance text-foreground sm:text-5xl md:text-6xl"
        >
          {t.accueil.titre}
        </h1>
        <p className="mt-4 max-w-[52ch] text-lg text-pretty text-muted-foreground">{t.accueil.intro}</p>

        <FriseNiveau className="mt-10 max-w-3xl" />

        <form role="search" onSubmit={surEnvoi} className="relative mt-6 w-full max-w-3xl text-left">
          <div
            className={cn(
              "flex h-16 items-center gap-2 rounded-full border border-input bg-background pr-2 pl-5 transition-[border-color,box-shadow]",
              "focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/25",
              listeVisible && "shadow-pop",
            )}
          >
            <SearchIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
            <div className="relative min-w-0 flex-1">
              <input
                type="search"
                role="combobox"
                aria-label={t.accueil.recherche.label}
                aria-expanded={listeVisible}
                aria-controls={idListe}
                aria-autocomplete="list"
                aria-activedescendant={listeVisible && actif >= 0 ? idOption(actif) : undefined}
                name="q"
                autoComplete="off"
                spellCheck={false}
                value={requete}
                onChange={(event) => {
                  setRequete(event.target.value);
                  setOuvert(true);
                  setActif(-1);
                }}
                onFocus={() => setOuvert(true)}
                onBlur={() => setOuvert(false)}
                onKeyDown={surTouche}
                className="h-12 w-full bg-transparent text-base text-foreground outline-none md:text-lg [&::-webkit-search-cancel-button]:hidden"
              />
              {requete === "" && (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 flex items-center overflow-hidden text-base text-muted-foreground md:text-lg"
                >
                  <span
                    key={cle}
                    className={cn("truncate", !reduit && "animate-in fade-in-0 slide-in-from-bottom-2 duration-300")}
                  >
                    {exemple}
                  </span>
                </span>
              )}
            </div>
            {requete !== "" && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t.accueil.recherche.effacer}
                onClick={() => {
                  setRequete("");
                  setActif(-1);
                }}
                className="size-10"
              >
                <XIcon aria-hidden />
              </Button>
            )}
            <Button
              type="submit"
              size="lg"
              aria-label={t.accueil.recherche.bouton}
              className="size-12 p-0 text-base font-semibold sm:w-auto sm:px-6"
            >
              <SearchIcon aria-hidden className="sm:hidden" />
              <span className="hidden sm:inline">{t.accueil.recherche.bouton}</span>
            </Button>
          </div>

          <div
            id={idListe}
            role="listbox"
            aria-label={t.accueil.recherche.label}
            hidden={!listeVisible}
            className="absolute inset-x-0 top-full z-20 mt-2 max-h-[min(26rem,60vh)] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-popover p-2 shadow-pop"
          >
            {resultats.length === 0 ? (
              <p role="status" className="px-3 py-3 text-sm text-muted-foreground">
                {t.accueil.recherche.aucune}
              </p>
            ) : (
              ORDRE_TYPES.map((type) => {
                const duType = resultats.filter((s) => s.type === type);
                if (duType.length === 0) return null;
                const Icone = ICONES[type];
                return (
                  <div key={type} role="group" aria-labelledby={`${idListe}-${type}`} className="py-1">
                    <p id={`${idListe}-${type}`} className="px-3 pt-1 pb-1.5 text-xs font-semibold text-muted-foreground">
                      {t.accueil.recherche.groupes[type]}
                    </p>
                    {duType.map((suggestion) => {
                      const i = resultats.indexOf(suggestion);
                      return (
                        <div
                          key={suggestion.id}
                          id={idOption(i)}
                          role="option"
                          aria-selected={i === actif}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => aller(suggestion)}
                          onMouseEnter={() => setActif(i)}
                          className={cn(
                            "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2",
                            i === actif && "bg-accent",
                          )}
                        >
                          <Icone aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium text-foreground">{suggestion.libelle}</span>
                            <span className="block truncate text-sm text-muted-foreground">{suggestion.detail}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>
        </form>

        <Link
          href={routes.orientation(niveau ?? undefined)}
          className="mt-5 rounded-sm text-base font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {t.accueil.recherche.perdu}
        </Link>
      </div>
    </section>
  );
}
