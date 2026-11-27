import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { CriteresRecherche } from "@/lib/data/recherche";
import { DOMAINES } from "@/lib/data/domaines";
import { LIBELLES_NIVEAU, NIVEAUX } from "@/lib/niveaux";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";
import { cn } from "@/lib/utils";

const textes = t.recherche;

/** URL de la recherche avec certains critères changés (les autres sont gardés). */
export function urlRecherche(criteres: CriteresRecherche, changements: Partial<CriteresRecherche>) {
  const c = { ...criteres, ...changements };
  return routes.recherche({
    q: c.q || undefined,
    type: c.type ?? undefined,
    domaine: c.domaine ?? undefined,
    niveau: c.niveau ?? undefined,
  });
}

/** Barre de recherche simple (formulaire GET) : garde le niveau et le domaine choisis. */
export function BarreRecherche({ criteres }: { criteres: CriteresRecherche }) {
  return (
    <form role="search" action="/recherche" method="get" className="w-full">
      <div className="flex h-14 items-center gap-2 rounded-full border border-input bg-background pr-1.5 pl-4 focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/25">
        <SearchIcon aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <input
          type="search"
          name="q"
          defaultValue={criteres.q}
          aria-label={textes.champ}
          placeholder={`${textes.champ}…`}
          autoComplete="off"
          spellCheck={false}
          className="h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground"
        />
        {criteres.niveau && <input type="hidden" name="niveau" value={criteres.niveau} />}
        {criteres.domaine && <input type="hidden" name="domaine" value={criteres.domaine} />}
        {criteres.type === "ecole" && <input type="hidden" name="type" value="ecole" />}
        <Button type="submit" aria-label={textes.bouton} className="size-11 p-0 text-base font-semibold sm:w-auto sm:px-5">
          <SearchIcon aria-hidden className="sm:hidden" />
          <span className="hidden sm:inline">{textes.bouton}</span>
        </Button>
      </div>
    </form>
  );
}

function Pastille({ href, actif, children }: { href: string; actif: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={actif ? "true" : undefined}
      scroll={false}
      className={cn(
        "inline-flex min-h-9 items-center rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        actif
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-accent",
      )}
    >
      {children}
    </Link>
  );
}

/** Filtres par niveau et par domaine, sous forme de liens (l'URL garde l'état). */
export function FiltresRecherche({ criteres, domaineDisponible }: { criteres: CriteresRecherche; domaineDisponible: boolean }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <p id="filtre-niveau" className="w-20 shrink-0 text-sm font-semibold text-muted-foreground">
          {textes.niveau}
        </p>
        <ul aria-labelledby="filtre-niveau" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <li>
            <Pastille href={urlRecherche(criteres, { niveau: null })} actif={criteres.niveau === null}>
              {textes.tousNiveaux}
            </Pastille>
          </li>
          {NIVEAUX.map((niveau) => (
            <li key={niveau}>
              <Pastille href={urlRecherche(criteres, { niveau })} actif={criteres.niveau === niveau}>
                {LIBELLES_NIVEAU[niveau]}
              </Pastille>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
        <p id="filtre-domaine" className="w-20 shrink-0 pt-2 text-sm font-semibold text-muted-foreground">
          {textes.domaine}
        </p>
        {domaineDisponible ? (
          <ul aria-labelledby="filtre-domaine" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <li>
              <Pastille href={urlRecherche(criteres, { domaine: null })} actif={criteres.domaine === null}>
                {textes.tousDomaines}
              </Pastille>
            </li>
            {DOMAINES.map((d) => (
              <li key={d.id}>
                <Pastille href={urlRecherche(criteres, { domaine: d.id })} actif={criteres.domaine === d.id}>
                  {d.nom}
                </Pastille>
              </li>
            ))}
          </ul>
        ) : (
          <p className="pt-2 text-sm text-muted-foreground">{textes.domaineBientot}</p>
        )}
      </div>
    </div>
  );
}
