import {
  BookOpenIcon,
  CameraIcon,
  CodeIcon,
  DumbbellIcon,
  FlaskConicalIcon,
  GlobeIcon,
  GraduationCapIcon,
  HeartIcon,
  LeafIcon,
  MusicIcon,
  PaletteIcon,
  RocketIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Avatar d'un utilisateur. Par défaut : ses initiales ou une icône sur une
 * couleur choisie ; une vraie photo seulement pour les étudiants vérifiés
 * (choix de l'équipe : pas de photo de lycéens). Les paires couleur / texte ont
 * toutes un contraste d'au moins 6,4:1 (AA).
 */
export const COULEURS_AVATAR = {
  bleu: { fond: "#e3eefa", texte: "#174f86", nom: "Bleu" },
  vert: { fond: "#e2f3e8", texte: "#1d5e36", nom: "Vert" },
  violet: { fond: "#efe8fa", texte: "#55348f", nom: "Violet" },
  orange: { fond: "#fdebdc", texte: "#8a3f0c", nom: "Orange" },
  rose: { fond: "#fbe5ee", texte: "#8c2350", nom: "Rose" },
  jaune: { fond: "#fbf1cc", texte: "#6b5306", nom: "Jaune" },
  turquoise: { fond: "#dcf3f2", texte: "#145b58", nom: "Turquoise" },
  gris: { fond: "#eceff3", texte: "#3b4552", nom: "Gris" },
} as const;

export type CouleurAvatar = keyof typeof COULEURS_AVATAR;

export const ICONES_AVATAR = {
  diplome: { icone: GraduationCapIcon, nom: "Diplôme" },
  livre: { icone: BookOpenIcon, nom: "Livre" },
  science: { icone: FlaskConicalIcon, nom: "Sciences" },
  code: { icone: CodeIcon, nom: "Code" },
  art: { icone: PaletteIcon, nom: "Art" },
  musique: { icone: MusicIcon, nom: "Musique" },
  photo: { icone: CameraIcon, nom: "Photo" },
  sport: { icone: DumbbellIcon, nom: "Sport" },
  nature: { icone: LeafIcon, nom: "Nature" },
  monde: { icone: GlobeIcon, nom: "Monde" },
  fusee: { icone: RocketIcon, nom: "Fusée" },
  coeur: { icone: HeartIcon, nom: "Cœur" },
} as const;

export type IconeAvatar = keyof typeof ICONES_AVATAR;

/** Valeurs stockées pour un profil (colonnes proposées à social, C6). */
export type ChoixAvatar = {
  couleur: CouleurAvatar | null;
  icone: IconeAvatar | null;
  /** URL publique de la photo ; ignorée si l'utilisateur n'est pas vérifié. */
  photoUrl?: string | null;
};

export function estCouleurAvatar(v: unknown): v is CouleurAvatar {
  return typeof v === "string" && v in COULEURS_AVATAR;
}

export function estIconeAvatar(v: unknown): v is IconeAvatar {
  return typeof v === "string" && v in ICONES_AVATAR;
}

/** Couleur stable déduite du pseudo, pour un profil qui n'a rien choisi. */
export function couleurParDefaut(pseudo: string): CouleurAvatar {
  const cles = Object.keys(COULEURS_AVATAR) as CouleurAvatar[];
  let somme = 0;
  for (const c of pseudo.toLowerCase()) somme = (somme * 31 + c.charCodeAt(0)) >>> 0;
  return cles[somme % cles.length];
}

const TAILLES = {
  sm: { boite: "size-7", texte: "text-xs", icone: "size-3.5" },
  md: { boite: "size-10", texte: "text-sm", icone: "size-5" },
  lg: { boite: "size-16", texte: "text-xl", icone: "size-8" },
  xl: { boite: "size-24", texte: "text-3xl", icone: "size-11" },
} as const;

export function Avatar({
  pseudo,
  choix,
  taille = "md",
  className,
}: {
  pseudo: string;
  choix?: ChoixAvatar | null;
  taille?: keyof typeof TAILLES;
  className?: string;
}) {
  const t = TAILLES[taille];
  const base = cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full", t.boite, className);

  if (choix?.photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- photo de Supabase Storage, taille fixe et petite
      <img src={choix.photoUrl} alt="" width={96} height={96} className={cn(base, "object-cover")} />
    );
  }

  const couleur = COULEURS_AVATAR[choix?.couleur ?? couleurParDefaut(pseudo)];
  const Icone = choix?.icone ? ICONES_AVATAR[choix.icone].icone : null;

  return (
    <span aria-hidden className={cn(base, "font-heading font-bold uppercase")} style={{ backgroundColor: couleur.fond, color: couleur.texte }}>
      {Icone ? <Icone className={t.icone} strokeWidth={2} /> : <span className={t.texte}>{pseudo.slice(0, 1)}</span>}
    </span>
  );
}
