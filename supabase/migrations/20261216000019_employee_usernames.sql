-- Usernames are login identifiers across organizations and are case-insensitive.
create unique index app_user_profiles_username_unique
on public.app_user_profiles(lower(trim(username)))
where nullif(trim(username),'') is not null;

create function public.save_configuration_employee_with_username(
  p_actor uuid,p_branch bigint,p_user uuid,p_create boolean,p_name text,p_phone text,
  p_position text,p_role uuid,p_branches bigint[],p_active boolean,p_username text default null
)
returns void language plpgsql security definer set search_path='' as $$
declare v_username text:=lower(trim(p_username));
begin
  if p_username is not null and (
    v_username !~ '^[a-z0-9][a-z0-9._-]{2,49}$'
    and not (not p_create and exists(
      select 1 from public.app_user_profiles p where p.user_id=p_user
      and lower(trim(p.username))=v_username
    ))
  ) then
    raise exception 'Ingresa un usuario de 3 a 50 caracteres con letras, números, puntos, guiones o guiones bajos.'
    using errcode='22023';
  end if;
  perform public.save_configuration_employee(
    p_actor,p_branch,p_user,p_create,p_name,p_phone,p_position,p_role,p_branches,p_active
  );
  if p_username is not null then
    update public.app_user_profiles set username=v_username where user_id=p_user;
  end if;
end
$$;
revoke all on function public.save_configuration_employee_with_username(uuid,bigint,uuid,boolean,text,text,text,uuid,bigint[],boolean,text)
from public,anon,authenticated;
grant execute on function public.save_configuration_employee_with_username(uuid,bigint,uuid,boolean,text,text,text,uuid,bigint[],boolean,text)
to service_role;

create or replace function public.login_email_for_username(p_username text)
returns text language sql stable security definer set search_path='' as $$
  select min(email) from public.app_user_profiles
  where lower(trim(username))=lower(trim(p_username)) and active
  having count(*)=1
$$;

create or replace function public.configuration_snapshot()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_tenant uuid:=tahona_private.require_configuration_admin();
begin
  return jsonb_build_object(
    'branches',(select coalesce(jsonb_agg(to_jsonb(b) order by b.is_active desc,b.name),'[]') from public.branches b where b.tenant_id=v_tenant),
    'roles',(select coalesce(jsonb_agg(to_jsonb(r) order by r.name),'[]') from public.configuration_roles r where r.tenant_id=v_tenant),
    'employees',(select coalesce(jsonb_agg(to_jsonb(e) || jsonb_build_object(
        'username',(select p.username from public.app_user_profiles p where p.user_id=e.user_id),
        'branch_ids',
        (select coalesce(jsonb_agg(m.branch_id order by m.branch_id),'[]') from public.branch_memberships m join public.branches b on b.id=m.branch_id
         where b.tenant_id=v_tenant and m.user_id=e.user_id)
      ) order by e.active desc,e.full_name),'[]') from public.configuration_employees e where e.tenant_id=v_tenant),
    'activity',(select coalesce(jsonb_agg(to_jsonb(a) order by a.id desc),'[]') from
      (select l.id,l.entity,l.target_id,l.action,l.created_at,coalesce(p.full_name,'Administrador') actor_name
       from public.configuration_activity l left join public.app_user_profiles p on p.user_id=l.actor_id
       where l.tenant_id=v_tenant order by l.id desc limit 40) a)
  );
end
$$;

drop function public.configuration_effective_permissions();
create function public.configuration_effective_permissions()
returns table(branch_id bigint,permissions text[],full_name text,username text)
language sql stable security definer set search_path = '' as $$
  select m.branch_id, coalesce(r.permissions,m.permissions), p.full_name,p.username
  from public.branch_memberships m join public.branches b on b.id=m.branch_id
  left join public.configuration_roles r on r.id=m.configuration_role_id and r.tenant_id=b.tenant_id
  left join public.app_user_profiles p on p.user_id=m.user_id
  where m.user_id=auth.uid() and m.active and b.is_active
$$;

revoke all on function public.configuration_effective_permissions() from public,anon;
grant execute on function public.configuration_effective_permissions() to authenticated;
