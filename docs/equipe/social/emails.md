# E-mails d'authentification (Supabase + Brevo)

*Note du rôle social. À refaire à l'identique sur tout nouveau projet Supabase (par exemple la base « démo » de J4).*

## Pourquoi un SMTP perso
Le SMTP intégré de Supabase n'envoie que quelques e-mails par heure pour tout le projet (`over_email_send_rate_limit`). On passe par Brevo (offre gratuite : 300 e-mails par jour). Grâce au mot de passe (#58), un compte ne reçoit en principe qu'un e-mail, à la première connexion ; le lien sert ensuite de « mot de passe oublié ».

## Brevo
- Compte de Nassim (offre gratuite). Relais SMTP activé.
- Expéditeur validé : « What'Sup » `whatsup.corporate@gmail.com`. Supabase doit utiliser **un expéditeur validé dans ce même compte**, sinon Brevo refuse l'envoi (« the sender you used … is not valid »).
- Une adresse Gmail comme expéditeur reste acceptée (Brevo la remplace par une adresse `…@brevosend.com`) ; pas de domaine authentifié pendant le hackathon.

## Supabase
**Authentication → Emails → SMTP Settings** (Enable Custom SMTP) :

| Champ | Valeur |
|---|---|
| Sender email address | `whatsup.corporate@gmail.com` |
| Sender name | `What'Sup` |
| Host | `smtp-relay.brevo.com` |
| Port number | `587` |
| Username | identifiant SMTP du compte Brevo (page SMTP & API → SMTP) |
| Password | une clé SMTP Brevo (jamais dans Git ni dans un message) |

**Authentication → Rate Limits** : limite d'e-mails par heure relevée (100 ; plafond Brevo : 300 par jour).

**Authentication → Emails → Templates** : les deux modèles ci-dessous.

## Modèles d'e-mail
Le lien mène **directement** à `/auth/confirm` avec un `token_hash`, au lieu de `{{ .ConfirmationURL }}` (qui passe par Supabase et ouvre la session par PKCE).

Pourquoi :
- la messagerie ENSAI clique chaque lien 4 à 14 s après la livraison (vu dans le rapport d'envois de Brevo) : avec `{{ .ConfirmationURL }}`, ce clic consomme le lien avant l'humain. Le filtre ne peut pas joindre `localhost`, donc le nouveau lien reste intact ;
- plus besoin d'ouvrir le lien dans le navigateur qui l'a demandé (pas de secret PKCE) ;
- `{{ .RedirectTo }}` reprend l'adresse envoyée par l'appli (`…/auth/confirm?suivant=…`) : on revient sur la bonne page. La route [`/auth/confirm`](../../../web/src/app/(social)/auth/confirm/route.ts) gère déjà `token_hash` et `type`.

Limite : le lien pointe vers `localhost:3000`, il faut l'ouvrir sur l'ordinateur qui fait tourner l'appli.

**Confirm signup** · sujet `Confirme ton adresse · What'Sup`
```html
<h2>Bienvenue sur What'Sup</h2>
<p>Clique sur ce lien pour confirmer ton adresse et créer ton compte :</p>
<p><a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email">Confirmer mon adresse</a></p>
<p>Ce lien ne sert qu'une fois. Si tu n'as rien demandé, ignore cet e-mail.</p>
```

**Magic Link** · sujet `Ton lien de connexion · What'Sup`
```html
<h2>Connexion à What'Sup</h2>
<p>Clique sur ce lien pour te connecter :</p>
<p><a href="{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email">Me connecter</a></p>
<p>Ce lien ne sert qu'une fois. Si tu n'as rien demandé, ignore cet e-mail.</p>
```

## Diagnostic
- **Brevo** : rapport des événements transactionnels (connecteur Brevo, ou Transactionnel → Logs) : `requests`, `delivered`, `clicks`, `error` avec le motif.
- **Base** (lecture seule) : dans `auth.users`, `email_confirmed_at` (adresse prouvée), `recovery_sent_at` (dernier lien envoyé), `last_sign_in_at` ; un compte confirmé sans ligne dans `public.profiles` n'a jamais ouvert de session : il redemande un lien.
- Une adresse déjà confirmée reçoit l'e-mail « Magic Link », plus jamais « Confirm signup » : c'est normal, il fait le même travail.
