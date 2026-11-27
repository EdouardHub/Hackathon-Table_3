import { OngletsSoulignes } from "@/components/navigation/onglets";
import { routes } from "@/lib/routes";
import { textesSocial } from "../textes";

export type SousOnglet = "faq" | "questions" | "canal";

const textes = textesSocial.espace.sousOnglets;

/**
 * Sous-onglets FAQ, Questions-Réponses et Canal (liens : l'URL garde l'onglet ouvert).
 * Règle commune des menus (web/DESIGN.md) : onglets soulignés pour changer de section.
 */
export function SocialSubTabs({ institutionId, actif }: { institutionId: string; actif: SousOnglet }) {
  return (
    <OngletsSoulignes
      label={textes.label}
      elements={[
        { cle: "faq", libelle: textes.faq, href: routes.social(institutionId, { onglet: "faq" }), actif: actif === "faq" },
        { cle: "questions", libelle: textes.questions, href: routes.social(institutionId), actif: actif === "questions" },
        { cle: "canal", libelle: textes.canal, href: routes.social(institutionId, { onglet: "canal" }), actif: actif === "canal" },
      ]}
    />
  );
}
