"use client";

import { Camera, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Avatar, type ChoixAvatar } from "@/components/profil/avatar";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { enregistrerPhotoProfil, retirerPhotoProfil } from "../actions";
import { BUCKET_AVATARS, PHOTO_TAILLE_MAX, PHOTO_TYPES } from "../lib/profil";
import { textesSocial } from "../textes";

const textes = textesSocial.profilDetails;
const EXTENSIONS: Record<(typeof PHOTO_TYPES)[number], string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

type Props = {
  userId: string;
  pseudo: string;
  avatar: ChoixAvatar;
};

/**
 * Photo de profil des étudiants vérifiés. Le fichier part directement du navigateur vers
 * Supabase Storage (dossier `<uid>/`, le bucket refuse les non-vérifiés), puis le serveur
 * enregistre son chemin dans le profil et supprime l'ancienne photo.
 */
export function PhotoUpload({ userId, pseudo, avatar }: Props) {
  const router = useRouter();
  const champ = useRef<HTMLInputElement>(null);
  const [envoi, setEnvoi] = useState(false);
  const [retrait, demarrerRetrait] = useTransition();
  const [message, setMessage] = useState<{ type: "erreur" | "ok"; texte: string } | null>(null);

  async function envoyer(fichier: File) {
    setMessage(null);
    if (!(PHOTO_TYPES as readonly string[]).includes(fichier.type)) {
      setMessage({ type: "erreur", texte: textes.erreurPhotoType });
      return;
    }
    if (fichier.size > PHOTO_TAILLE_MAX) {
      setMessage({ type: "erreur", texte: textes.erreurPhotoTaille });
      return;
    }
    setEnvoi(true);
    try {
      // Nom unique : la nouvelle photo ne reste pas cachée derrière l'ancienne dans le cache du navigateur.
      const chemin = `${userId}/${Date.now()}.${EXTENSIONS[fichier.type as (typeof PHOTO_TYPES)[number]]}`;
      const { error } = await createClient().storage.from(BUCKET_AVATARS).upload(chemin, fichier, {
        contentType: fichier.type,
        cacheControl: "3600",
      });
      const { ok } = error ? { ok: false } : await enregistrerPhotoProfil(chemin);
      if (!ok) {
        setMessage({ type: "erreur", texte: textes.erreurPhotoEnvoi });
        return;
      }
      setMessage({ type: "ok", texte: textes.photoEnregistree });
      router.refresh();
    } finally {
      setEnvoi(false);
      if (champ.current) champ.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <Avatar pseudo={pseudo} choix={avatar} taille="xl" />
        <div className="flex flex-col gap-2">
          <input
            ref={champ}
            id="photo"
            type="file"
            accept={PHOTO_TYPES.join(",")}
            className="sr-only"
            onChange={(evenement) => {
              const fichier = evenement.target.files?.[0];
              if (fichier) void envoyer(fichier);
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={envoi}
            onClick={() => champ.current?.click()}
            className="h-11 gap-2 self-start px-5 text-base font-semibold"
          >
            <Camera aria-hidden className="size-5" />
            {envoi ? textes.envoiEnCours : avatar.photoUrl ? textes.changerPhoto : textes.choisirPhoto}
          </Button>
          {avatar.photoUrl && (
            <Button
              type="button"
              variant="ghost"
              disabled={retrait || envoi}
              onClick={() => {
                if (window.confirm(textes.confirmerRetrait)) {
                  demarrerRetrait(async () => {
                    await retirerPhotoProfil();
                    setMessage(null);
                    router.refresh();
                  });
                }
              }}
              className="h-10 gap-1.5 self-start px-3 text-sm font-semibold text-muted-foreground hover:text-destructive"
            >
              <Trash2 aria-hidden className="size-4" />
              {textes.retirerPhoto}
            </Button>
          )}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{textes.photoAide}</p>
      {message && (
        <p role={message.type === "erreur" ? "alert" : "status"} className={message.type === "erreur" ? "text-base text-destructive" : "text-base text-muted-foreground"}>
          {message.texte}
        </p>
      )}
    </div>
  );
}
