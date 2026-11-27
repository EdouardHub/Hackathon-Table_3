# 04 · Journal des décisions

*Fichier commun, en ajout seulement : on ajoute en fin de fichier et on ne modifie pas une entrée existante. Pour revenir sur une décision, on en ajoute une nouvelle qui la remplace. Git fusionne automatiquement les ajouts simultanés (`merge=union` dans `.gitattributes`).*

On consigne ici toute décision qui touche plus d'un rôle. Les choix internes à un rôle vont dans la section « Choix techniques locaux » de son fichier.

Format :
```
### D-<PRÉFIXE>-nn · <JJ/MM HHh> · <auteur>
**Décision** : …
**Pourquoi** : …
**Impact** : quels rôles, quels contrats.
```
Préfixes : DAT, REC, SOC, FRT, et EQ pour une décision d'équipe.

---

### D-EQ-01 · 27/11 12h · Nassim, pour l'équipe
**Décision** : stack Next.js (TypeScript, Tailwind) + Supabase (Postgres, Auth, Realtime, pgvector) + Vercel. Python uniquement pour le pipeline de données hors ligne.
**Pourquoi** : un seul service à déployer ; chaque brique de Supabase couvre un rôle (base pour data, pgvector pour reco, Auth et Realtime pour social) ; une prévisualisation Vercel par PR facilite l'intégration.
**Impact** : tous. Front crée le squelette dans `web/`.

### D-EQ-02 · 27/11 12h · Nassim, pour l'équipe
**Décision** : un responsable par rôle. Data : Edouard. Reco : theauclt. Social : Nassim. Front et intégration : Milyan. Nassim anime les points d'équipe, Milyan garde `main`. Binômes prévus : data + reco sur la taxonomie et l'enrichissement des formations ; reco est le renfort de data, front celui de social.
**Pourquoi** : une partie qui a deux responsables n'appartient à personne. Les données sont la partie la plus lourde, et reco en dépend.
**Impact** : tous, voir CLAUDE.md.

### D-EQ-03 · 27/11 12h · Nassim, pour l'équipe
**Décision** : chaque fichier de doc a un seul rédacteur. Chacun écrit dans son fichier de rôle ; les questions aux autres vont dans son propre fichier ; les fichiers communs changent par PR ; les interfaces passent par 02-CONTRATS.md.
**Pourquoi** : 4 Claude sans mémoire partagée ; éviter les conflits Git sur la doc.
**Impact** : tous.

### D-EQ-04 · 27/11 12h · Nassim, pour l'équipe
**Décision** : branches courtes `<rôle>/<sujet>`, PR obligatoires, fusion en squash. L'auteur fusionne seul ce qui ne touche que ses dossiers ; une relecture est obligatoire sur les fichiers partagés (CODEOWNERS). Les hooks Claude bloquent le push direct sur `main` et le force-push.
**Pourquoi** : `main` doit rester déployable sans ralentir le travail de chacun.
**Impact** : tous, voir 05-GIT.md.
