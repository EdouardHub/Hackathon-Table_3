-- Social · badge « étudiant vérifié » réservé aux adresses étudiantes, là où on les connaît (T-SOC-17).
-- Les domaines de C4 viennent des sites web des établissements : le personnel (`prof@ensai.fr`) était
-- vérifié comme les étudiants (`eleve@eleve.ensai.fr`) et pouvait donner un avis sur sa propre école.
-- Règle (décision de Nassim, 27/11) : si un établissement a au moins un domaine `audience = 'students'`,
-- seul un domaine étudiant vérifie ; un domaine `staff` ne vérifie jamais. Ailleurs, rien ne change.
-- Les domaines étudiants sont ajoutés par data (Q-SOC-08). Les affiliations déjà vérifiées restent.
-- Dépend de : 20261127164000_data_referentiel (C4), 20261127180000_social_affiliations

create or replace function public.verify_my_email_affiliation()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid         uuid := auth.uid();
  v_email       text;
  v_dom         text;
  v_institution text;
  v_audience    text;
begin
  if v_uid is null then
    raise exception 'non_connecte' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.profiles where id = v_uid) then
    raise exception 'profil_manquant' using errcode = 'P0001';
  end if;

  -- Adresse prouvée par le lien de connexion.
  select u.email into v_email
  from auth.users u
  where u.id = v_uid and u.email_confirmed_at is not null;
  if v_email is null or position('@' in v_email) = 0 then
    return null;
  end if;
  v_dom := lower(trim(split_part(v_email, '@', 2)));

  -- Même correspondance que institution_for_email (C4) : domaine exact, ou sous-domaine si
  -- includes_subdomains ; le domaine le plus long l'emporte. On garde en plus son audience.
  select d.institution_id, d.audience into v_institution, v_audience
  from public.institution_email_domains d
  where v_dom = d.domain
     or (d.includes_subdomains and right(v_dom, length(d.domain) + 1) = '.' || d.domain)
  order by length(d.domain) desc
  limit 1;

  if v_institution is null or v_audience = 'staff' then
    return null;
  end if;
  -- Domaine général d'un établissement dont on connaît le domaine étudiant : sans doute le personnel.
  if v_audience = 'all' and exists (
    select 1 from public.institution_email_domains s
    where s.institution_id = v_institution and s.audience = 'students'
  ) then
    return null;
  end if;

  insert into public.affiliations (user_id, institution_id, verification_status, verified_email_domain, verified_at)
  values (v_uid, v_institution, 'email_verified', v_dom, now())
  on conflict (user_id, institution_id) do update
    set verification_status   = 'email_verified',
        verified_email_domain = excluded.verified_email_domain,
        verified_at           = now();

  return v_institution;
end;
$$;

revoke execute on function public.verify_my_email_affiliation() from public, anon;
grant execute on function public.verify_my_email_affiliation() to authenticated;
