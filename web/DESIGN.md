---
name: What'Sup
description: Application d'orientation. Fond blanc, gris très clairs pour les surfaces, un seul bleu (ENSAI) pour l'action. Sobre et rassurant, inspiré de la clarté des produits Meta, sans en reprendre l'identité.
colors:
  primary: "#1f72b8"        # bleu ENSAI foncé : boutons, liens, états actifs (5:1 avec du blanc)
  brand: "#2d87cc"          # bleu ENSAI officiel : décor seulement (anneaux des stories)
  background: "#ffffff"
  foreground: "#1c1e21"
  muted: "#f1f4f7"          # surfaces : cartes de questions, bloc d'appel, groupe de niveaux
  muted-foreground: "#5d6c7b"
  accent: "#e8f1fa"         # survol, option active, avatars
  accent-foreground: "#17588f"
  border: "#dee3e9"
  input: "#ced0d4"
typography:
  heading: Bricolage Grotesque (h1 à h3, appliquée d'office ; graisses 700 à 800) · fichier local web/src/app/fonts (OFL)
  body: Atkinson Hyperlegible Next (texte courant, 16 px minimum) · fichier local web/src/app/fonts (OFL)
  scale: h1 36/48/60 px · h2 24/30 px · h3 18 px · texte 16-18 px · légende 14 px
rounded:
  button: full (pilule)
  card: 16 px (rounded-2xl)
  block: 24 px (rounded-3xl, bloc d'appel)
  control: 12 px (rounded-xl, options de liste)
shadow:
  pop: "--pop-shadow" (classe shadow-pop) : uniquement pour ce qui flotte (suggestions, modales, pastille cadenas)
---

# DESIGN.md de What'Sup

Les tokens vivent dans `web/src/app/globals.css` ; ce fichier dit **comment s'en servir**. Lis-le avant de construire un écran. Références d'inspiration : fiche Meta de `awesome-design-md` (neutres, pilules, sobriété).

## Logo
Proposition B (D-FRT-06) : une bulle de discussion bleue (`#1f72b8`) avec un « W » blanc tracé comme une ligne qui monte et redescend, à gauche du nom « What'Sup » en Bricolage Grotesque extra-gras.
- Dans le code : `<Logo nom={t.site.nom} />` ou `<MarqueLogo />` (`web/src/components/marque/logo.tsx`). Icône d'onglet : `web/src/app/icon.svg` ; écran d'accueil iPhone : `web/src/app/apple-icon.png`.
- Pour les slides : `web/public/marque/whatsup-logo.png` (fond clair), `whatsup-logo-blanc.png` (fond bleu ou sombre), `whatsup-icone.svg` (pictogramme seul, vectoriel).
- On ne le déforme pas, on ne change pas ses couleurs, on garde un espace libre autour égal à la moitié de sa hauteur.

## Principes
1. **Un seul bleu, pour agir.** `primary` sert aux boutons principaux, aux liens, aux états actifs et aux anneaux des stories (`brand`). Jamais en décor de fond, jamais en dégradé. Seule exception : les couleurs d'avatar (`web/src/components/profil/avatar.tsx`), des teintes claires qui identifient une personne et n'invitent à aucune action.
2. **Plat.** Pas d'ombre sur les cartes : une bordure `border` ou une surface `muted`. L'ombre `shadow-pop` est réservée à ce qui flotte au-dessus de la page.
3. **Une audace par écran.** Sur l'accueil, c'est la barre de recherche. Le reste reste calme.
4. **Lisible d'abord.** Texte 16 px minimum, contraste AA, lignes de moins de 80 caractères.
5. **Le vrai contenu, ou un contenu marqué.** Toute donnée fictive porte le badge « Exemple » (`<DemoBadge />`), sans exception.

## Composants
| Besoin | Utiliser | Règle |
|---|---|---|
| Action principale | `<Button>` (pilule bleue) | Un verbe et un objet : « Chercher une formation », pas « Valider ». Une seule par zone. |
| Action secondaire | `<Button variant="outline">` | « Se connecter », « J'ai déjà un compte ». |
| Lien qui ressemble à un bouton | `<Link className={buttonVariants(...)}>` | Navigation = lien, action = bouton. |
| Contenu réservé aux membres | `<LockedOverlay>` ou bouton avec cadenas qui appelle `useAuthModal()` | Visible mais flouté ; le clic ouvre « Crée ton compte pour continuer ». |
| Contenu fictif | `<DemoBadge />` | Obligatoire. |
| Choix exclusif court | groupe radio en pilules (voir `level-chips.tsx`) | Flèches du clavier pour changer. |
| Passer d'une section à l'autre d'une page | `<OngletsSoulignes>` (`@/components/navigation/onglets`) | Onglets soulignés, partout : fiche (École / Formations / Social), onglet Social (FAQ / Questions / Canal), recherche (Formations / Établissements). Liens, l'URL garde l'onglet. |
| Filtrer une liste | `<Pastilles>` (même fichier) | Pastilles à bordure, la pastille active en bleu plein : niveaux, domaines. Jamais de pastilles pleines grises pour naviguer. |
| Chargement | `<Skeleton>` | Même silhouette que le contenu final. |

## Titres
Règle globale (`globals.css`) : `h1` à `h4` en Bricolage Grotesque, gras et resserrés ; `h1` en extra-gras. Une page choisit la taille, jamais une graisse plus fine. Le texte courant reste en Atkinson Hyperlegible Next.

## Ton
Tutoiement, phrases courtes, voix active. Les erreurs disent quoi faire, sans s'excuser. Pas d'emoji décoratif. Ponctuation française : espace insécable avant `? ! :` et à l'intérieur des guillemets `« »`. Textes : ceux de front dans `src/lib/textes/fr.ts`, ceux de reco et de social dans `src/features/<rôle>/textes.ts` (même format, un seul rédacteur par fichier, Q-REC-07).

## Accessibilité (vérifiée avec la skill web-design-guidelines)
Focus visible partout (`focus-visible:outline-ring`), cibles d'au moins 40 px, `prefers-reduced-motion` respecté (pas d'avance automatique ni d'animation de texte), `aria-label` sur tout bouton sans texte, contenus flous en `aria-hidden` et `inert`.
