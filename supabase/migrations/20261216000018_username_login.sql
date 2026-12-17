-- Server-only lookup for username authentication. Ambiguous aliases cannot log in.
create function public.login_email_for_username(p_username text)
returns text language sql stable security definer set search_path='' as $$
  select min(email) from public.app_user_profiles
  where username=trim(p_username) and active
  having count(*)=1
$$;
revoke all on function public.login_email_for_username(text) from public,anon,authenticated;
grant execute on function public.login_email_for_username(text) to service_role;
