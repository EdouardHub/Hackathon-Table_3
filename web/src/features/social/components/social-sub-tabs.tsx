import { OngletsSoulignes } from "@/components/navigation/onglets";
import { routes } from "@/lib/routes";
import { textesSocial } from "../textes";

export type SousOnglet = "faq" | "canal";

const textes = textesSocial.espace.sousOnglets;

/**
 * Sous-onglets FAQ (par défaut) et Canal (D-SOC-06 : les questions libres sont dans la FAQ).
 * Liens : l'URL garde l'onglet ouvert (règle commune des menus, web/DESIGN.md).
 */
export function SocialSubTabs({ institutionId, actif }: { institutionId: string; actif: SousOnglet }) {
  return (
    <OngletsSoulignes
      label={textes.label}
      elements={[
        { cle: "faq", libelle: textes.faq, href: routes.social(institutionId), actif: actif === "faq" },
        { cle: "canal", libelle: textes.canal, href: routes.social(institutionId, { onglet: "canal" }), actif: actif === "canal" },
      ]}
    />
  );
}
