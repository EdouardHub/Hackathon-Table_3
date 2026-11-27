import { OngletsSoulignes } from "@/components/navigation/onglets";
import { routes, type OngletFiche } from "@/lib/routes";
import { t } from "@/lib/textes";

const textes = t.fiche.onglets;

/**
 * Onglets de la fiche (règle commune : onglets soulignés). École et Formations
 * sont des pages de front ; Social mène à la page de social, /social/[institutionId]
 * (Q-FRT-04, Q-SOC-01), qui réutilise ce composant.
 */
export function FicheOnglets({ id, actif, nombreFormations }: { id: string; actif: OngletFiche; nombreFormations: number }) {
  return (
    <OngletsSoulignes
      label={textes.label}
      pleineLargeur
      elements={[
        { cle: "ecole", libelle: textes.ecole, href: routes.etablissement(id), actif: actif === "ecole" },
        {
          cle: "formations",
          libelle: textes.formations,
          compte: nombreFormations,
          href: routes.etablissement(id, "formations"),
          actif: actif === "formations",
        },
        { cle: "social", libelle: textes.social, href: routes.social(id), actif: actif === "social" },
      ]}
    />
  );
}
