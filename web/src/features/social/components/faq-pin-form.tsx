import { Button } from "@/components/ui/button";
import { epinglerFaq } from "../actions";
import { THEMES_FAQ } from "../lib/moderation";
import { textesSocial } from "../textes";

const textes = textesSocial.faq;

/**
 * Modérateurs : ranger une réponse dans un thème de la FAQ, ou l'en retirer (T-SOC-13).
 * `key` = thème enregistré : après l'envoi, React remet le formulaire à sa valeur de départ ; sans
 * nouvelle clé, le menu revenait à l'ancien thème alors que la base avait bien changé.
 */
export function FaqPinForm({ answerId, chemin, theme }: { answerId: string; chemin: string; theme: string | null }) {
  const id = `faq-${answerId}`;
  return (
    <form
      key={theme ?? ""}
      action={epinglerFaq.bind(null, answerId, chemin)}
      className="flex flex-wrap items-center gap-2"
    >
      <label htmlFor={id} className="text-sm font-semibold text-muted-foreground">
        {textes.epinglerLabel}
      </label>
      <select
        id={id}
        name="theme"
        defaultValue={theme ?? ""}
        className="h-10 rounded-xl border border-input bg-background px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
      >
        <option value="">{textes.aucunTheme}</option>
        {THEMES_FAQ.map((t) => (
          <option key={t} value={t}>
            {textes.themes[t]}
          </option>
        ))}
      </select>
      <Button type="submit" variant="outline" className="h-10 px-3 text-sm font-semibold">
        {textes.epingler}
      </Button>
    </form>
  );
}
