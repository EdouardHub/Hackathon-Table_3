import { SearchIcon } from "lucide-react";
import { Pastilles } from "@/components/navigation/onglets";
import { Button } from "@/components/ui/button";
import { COUTS_MAX, TRIS, type CriteresRecherche, type FiltresDisponibles } from "@/lib/data/recherche";
import { DOMAINES } from "@/lib/data/domaines";
import { LIBELLES_ETAT, NIVEAUX } from "@/lib/niveaux";
import { routes } from "@/lib/routes";
import { t } from "@/lib/textes";

const textes = t.recherche;

/** URL de la recherche avec certains critères changés (les autres sont gardés). */
export function urlRecherche(criteres: CriteresRecherche, changements: Partial<CriteresRecherche>) {
  const c = { ...criteres, ...changements };
  return routes.recherche({
    q: c.q || undefined,
    type: c.type ?? undefined,
    domaine: c.domaine ?? undefined,
    niveau: c.niveau ?? undefined,
    tri: c.tri === "pertinence" ? undefined : c.tri,
    secteur: c.secteur === "public" ? "public" : c.secteur === "private" ? "prive" : undefined,
    alternance: c.alternance ? "1" : undefined,
    reconnu: c.reconnu ? "1" : undefined,
    cout: c.coutMax === null ? undefined : String(c.coutMax),
    internat: c.internat ? "1" : undefined,
    etoilee: c.etoilee ? "1" : undefined,
  });
}

/** Paramètres de l'URL des filtres actifs, pour les recopier dans le formulaire de recherche. */
function parametresFiltres(criteres: CriteresRecherche): [string, string][] {
  const url = new URL(urlRecherche(criteres, { q: "", type: null, domaine: null, niveau: null, tri: "pertinence" }), "http://x");
  return [...url.searchParams.entries()];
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
        {criteres.tri !== "pertinence" && <input type="hidden" name="tri" value={criteres.tri} />}
        {parametresFiltres(criteres).map(([cle, valeur]) => (
          <input key={cle} type="hidden" name={cle} value={valeur} />
        ))}
        <Button type="submit" aria-label={textes.bouton} className="size-11 p-0 text-base font-semibold sm:w-auto sm:px-5">
          <SearchIcon aria-hidden className="sm:hidden" />
          <span className="hidden sm:inline">{textes.bouton}</span>
        </Button>
      </div>
    </form>
  );
}

/** Filtres par niveau et par domaine, sous forme de liens (l'URL garde l'état). */
export function FiltresRecherche({
  criteres,
  domaineDisponible,
  disponibles,
}: {
  criteres: CriteresRecherche;
  domaineDisponible: boolean;
  disponibles: FiltresDisponibles;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <p id="filtre-niveau" className="w-28 shrink-0 text-sm font-semibold text-muted-foreground">
          {textes.niveau}
        </p>
        <Pastilles
          labelledBy="filtre-niveau"
          elements={[
            { cle: "tous", libelle: textes.tousNiveaux, href: urlRecherche(criteres, { niveau: null }), actif: criteres.niveau === null },
            ...NIVEAUX.map((niveau) => ({
              cle: niveau,
              libelle: LIBELLES_ETAT[niveau],
              href: urlRecherche(criteres, { niveau }),
              actif: criteres.niveau === niveau,
            })),
          ]}
        />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
        <p id="filtre-domaine" className="w-28 shrink-0 pt-2 text-sm font-semibold text-muted-foreground">
          {textes.domaine}
        </p>
        <div className="flex flex-col gap-1">
          <Pastilles
            labelledBy="filtre-domaine"
            elements={[
              { cle: "tous", libelle: textes.tousDomaines, href: urlRecherche(criteres, { domaine: null }), actif: criteres.domaine === null },
              ...DOMAINES.map((d) => ({
                cle: d.id,
                libelle: d.nom,
                href: urlRecherche(criteres, { domaine: d.id }),
                actif: criteres.domaine === d.id,
              })),
            ]}
          />
          {/* Secours : sans étiquettes ONISEP, le domaine choisi filtre par mots-clés de l'intitulé ; on le dit. */}
          {!domaineDisponible && criteres.domaine && (
            <p className="text-sm text-muted-foreground">{textes.domaineParMotsCles}</p>
          )}
        </div>
      </div>
      <FiltresCriteres criteres={criteres} disponibles={disponibles} />
    </div>
  );
}

/**
 * Filtres de C2 v1.4 et public / privé, alternance (T-FRT-27). Chacun n'apparaît que s'il changerait
 * la liste (règle d'Edouard) ou s'il est déjà actif. Un clic active ou retire le filtre.
 */
function FiltresCriteres({ criteres, disponibles }: { criteres: CriteresRecherche; disponibles: FiltresDisponibles }) {
  const f = textes.filtres;
  const bascules = [
    { cle: "public", libelle: f.public, montre: disponibles.secteur, actif: criteres.secteur === "public", changement: { secteur: criteres.secteur === "public" ? null : "public" } },
    { cle: "prive", libelle: f.prive, montre: disponibles.secteur, actif: criteres.secteur === "private", changement: { secteur: criteres.secteur === "private" ? null : "private" } },
    { cle: "alternance", libelle: f.alternance, montre: disponibles.alternance, actif: criteres.alternance, changement: { alternance: !criteres.alternance } },
    { cle: "reconnu", libelle: f.reconnu, montre: disponibles.reconnu, actif: criteres.reconnu, changement: { reconnu: !criteres.reconnu } },
    { cle: "internat", libelle: f.internat, montre: disponibles.internat, actif: criteres.internat, changement: { internat: !criteres.internat } },
    { cle: "etoilee", libelle: f.etoilee, montre: disponibles.etoilee, actif: criteres.etoilee, changement: { etoilee: !criteres.etoilee } },
  ] satisfies { cle: string; libelle: string; montre: boolean; actif: boolean; changement: Partial<CriteresRecherche> }[];
  const visibles = bascules.filter((b) => b.montre || b.actif);
  const coutVisible = disponibles.cout || criteres.coutMax !== null;
  if (visibles.length === 0 && !coutVisible) return null;

  return (
    <>
      {visibles.length > 0 && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
          <p id="filtre-criteres" className="w-28 shrink-0 pt-2 text-sm font-semibold text-muted-foreground">
            {f.label}
          </p>
          <div className="flex flex-col gap-1">
            <Pastilles
              labelledBy="filtre-criteres"
              elements={visibles.map((b) => ({ cle: b.cle, libelle: b.libelle, href: urlRecherche(criteres, b.changement), actif: b.actif }))}
            />
            {criteres.reconnu && <p className="text-sm text-muted-foreground">{f.noteReconnu}</p>}
          </div>
        </div>
      )}
      {coutVisible && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
          <p id="filtre-cout" className="w-28 shrink-0 pt-2 text-sm font-semibold text-muted-foreground">
            {f.cout}
          </p>
          <div className="flex flex-col gap-1">
            <Pastilles
              labelledBy="filtre-cout"
              elements={[
                { cle: "tous", libelle: f.coutTous, href: urlRecherche(criteres, { coutMax: null }), actif: criteres.coutMax === null },
                ...COUTS_MAX.map((euros) => ({
                  cle: String(euros),
                  libelle: f.coutMax(euros),
                  href: urlRecherche(criteres, { coutMax: euros }),
                  actif: criteres.coutMax === euros,
                })),
              ]}
            />
            {criteres.coutMax !== null && <p className="text-sm text-muted-foreground">{f.noteCout}</p>}
          </div>
        </div>
      )}
    </>
  );
}

/** Ordre des résultats, toujours visible, avec une phrase qui dit comment ils sont classés. */
export function TriRecherche({ criteres }: { criteres: CriteresRecherche }) {
  const explication =
    criteres.tri === "pertinence"
      ? criteres.q
        ? textes.tris.explicationPertinence(criteres.q)
        : textes.tris.explicationSansMot
      : criteres.type === "ecole"
        ? textes.tris.explicationsEtablissements[criteres.tri]
        : textes.tris.explications[criteres.tri];
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
        <p id="tri-recherche" className="w-28 shrink-0 text-sm font-semibold text-muted-foreground">
          {textes.tris.label}
        </p>
        <Pastilles
          labelledBy="tri-recherche"
          elements={TRIS.map((tri) => ({
            cle: tri,
            libelle: textes.tris.noms[tri],
            href: urlRecherche(criteres, { tri }),
            actif: criteres.tri === tri,
          }))}
        />
      </div>
      <p className="text-sm text-muted-foreground sm:pl-32">{explication}</p>
    </div>
  );
}
