-- Social · quota de demandes de message privé (D-SOC-08, T-SOC-29) : 2 nouvelles demandes au plus
-- par 7 jours glissants, en plus de la limite de 2 demandes en attente (D-SOC-02).
-- Reprend la dernière définition de check_contact_request (20261128023000_social_demande_cachee).

create index if not exists contact_requests_requester_created_idx
  on public.contact_requests (requester_id, created_at);

create or replace function public.check_contact_request()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_adult(new.requester_id) then
    raise exception 'Messages privés réservés aux majeurs' using errcode = 'P0001', hint = 'contact_minor_self';
  end if;
  -- Le statut « vérifié » est public : ce refus ne révèle rien.
  if not public.is_verified_for(new.recipient_id, new.institution_id) then
    raise exception 'Cette personne ne peut pas recevoir de demande' using errcode = 'P0001', hint = 'contact_unavailable';
  end if;
  if public.is_verified_for(new.requester_id, new.institution_id) then
    raise exception 'Tu es déjà étudiant de cet établissement' using errcode = 'P0001', hint = 'contact_already_member';
  end if;
  -- Les demandes cachées comptent comme les autres : sinon le quota révélerait qu'un destinataire est mineur.
  if (select count(*) from public.contact_requests
      where requester_id = new.requester_id and status = 'pending') >= 2 then
    raise exception 'Deux demandes en attente au plus' using errcode = 'P0001', hint = 'contact_quota';
  end if;
  -- D-SOC-08 : 2 nouvelles demandes au plus par 7 jours glissants, quel que soit leur sort
  -- (acceptée, refusée, retirée, cachée : sinon le quota révélerait qu'un destinataire est mineur).
  if (select count(*) from public.contact_requests
      where requester_id = new.requester_id
        and created_at > now() - interval '7 days') >= 2 then
    raise exception 'Deux nouvelles demandes par semaine au plus' using errcode = 'P0001', hint = 'contact_quota_week';
  end if;
  return new;
end;
$$;
