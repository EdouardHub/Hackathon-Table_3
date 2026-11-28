import { cn } from "@/lib/utils";

/**
 * Icône « IA » des boutons vers le questionnaire (recommandation par LLM) : « AI » dans un cadre
 * ouvert, avec une étoile. Dessin original (idée de Milyan, 28/11), en `currentColor` pour suivre
 * la couleur du bouton. Décorative : le texte du bouton dit déjà où il mène.
 */
export function IconeIA({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("size-4 shrink-0", className)}
    >
      {/* Cadre ouvert en haut à droite, là où se pose l'étoile. */}
      <path d="M12 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
      {/* « A » puis « I ». */}
      <path d="M8 16l2-6 2 6M8.7 14h2.6M15 10v6" />
      {/* Grande étoile pleine, petite étoile plus claire. */}
      <path
        d="M18.5 1.5c.4 2.3 1.2 3.1 3.5 3.5-2.3.4-3.1 1.2-3.5 3.5-.4-2.3-1.2-3.1-3.5-3.5 2.3-.4 3.1-1.2 3.5-3.5z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M14 1.2c.15.8.45 1.1 1.2 1.2-.75.1-1.05.4-1.2 1.2-.15-.8-.45-1.1-1.2-1.2.75-.1 1.05-.4 1.2-1.2z" fill="currentColor" stroke="none" opacity={0.55} />
    </svg>
  );
}
