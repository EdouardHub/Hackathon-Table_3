import Link from "next/link";
import { DemoBadge } from "@/components/accueil/demo-badge";
import { getBadges } from "../lib/badges";
import { THEMES_FAQ, listFaq } from "../lib/moderation";
import { textesSocial } from "../textes";
import { Signature } from "./question-card";

const textes = textesSocial.faq;

/** Sous-onglet FAQ : réponses épinglées par l'équipe, classées par thème (T-SOC-13, aucun LLM). */
export async function OngletFaq({ institutionId, chemin }: { institutionId: string; chemin: string }) {
  const reponses = await listFaq(institutionId);
  if (reponses.length === 0) return <p className="text-base text-muted-foreground">{textes.vide}</p>;

  const badges = await getBadges(reponses.map((r) => r.authorId), institutionId);
  const themes = THEMES_FAQ.filter((theme) => reponses.some((r) => r.theme === theme));

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl">{textes.titre}</h2>
        <p className="text-base text-muted-foreground">{textes.intro}</p>
      </div>
      {themes.map((theme) => (
        <section key={theme} aria-labelledby={`faq-${theme}`} className="flex flex-col gap-3">
          <h3 id={`faq-${theme}`} className="text-lg">
            {textes.themes[theme]}
          </h3>
          <ul className="flex flex-col gap-3">
            {reponses
              .filter((r) => r.theme === theme)
              .map((r) => (
                <li key={r.id} className="flex flex-col gap-3 rounded-2xl bg-muted p-5">
                  <Link
                    href={`${chemin}/questions/${r.questionId}`}
                    className="rounded-sm text-base font-semibold text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    {r.questionBody}
                  </Link>
                  <p className="text-base whitespace-pre-line">{r.body}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Signature
                      pseudo={r.authorPseudo}
                      avatar={r.authorAvatar}
                      badge={badges.get(r.authorId) ?? { kind: "candidate", isDemo: false }}
                    />
                    {r.isDemo && <DemoBadge />}
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
