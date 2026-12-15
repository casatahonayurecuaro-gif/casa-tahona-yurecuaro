-- Qualify candidate branch IDs explicitly when checking organization ownership.
create or replace function public.save_configuration_employee(
  p_actor uuid,p_branch bigint,p_user uuid,p_create boolean,p_name text,p_phone text,
  p_position text,p_role uuid,p_branches bigint[],p_active boolean
)
returns void language plpgsql security definer set search_path = '' as $$
declare v_tenant uuid:=tahona_private.administrator_tenant(p_actor,p_branch); v_email text;
begin
  if v_tenant is null or p_actor=p_user then
    raise exception 'Operación no autorizada.' using errcode='42501';
  end if;
  perform 1 from public.tenants where id=v_tenant for update;
  if length(trim(coalesce(p_name,''))) not between 1 and 120 or length(coalesce(p_phone,''))>40
     or length(coalesce(p_position,''))>100 or p_active is null or coalesce(cardinality(p_branches),0)=0 then
    raise exception 'Completa el nombre, el rol y las sucursales del empleado.';
  end if;
  if exists(select 1 from unnest(p_branches) target(branch_id) where target.branch_id is null or not exists(
       select 1 from public.branches b where b.id=target.branch_id and b.tenant_id=v_tenant
     )) or not exists(select 1 from public.configuration_roles where tenant_id=v_tenant and id=p_role) then
    raise exception 'Rol o sucursal fuera de la organización.' using errcode='42501';
  end if;
  select email into v_email from auth.users where id=p_user;
  if v_email is null then raise exception 'Cuenta no disponible.' using errcode='42501'; end if;
  if p_create then
    if exists(select 1 from public.branch_memberships where user_id=p_user) then
      raise exception 'Esta cuenta ya tiene acceso asignado.' using errcode='42501';
    end if;
    insert into public.configuration_employees(tenant_id,user_id,full_name,email,phone,position,role_id,active)
    values(v_tenant,p_user,trim(p_name),v_email,trim(coalesce(p_phone,'')),trim(coalesce(p_position,'')),p_role,p_active);
  else
    update public.configuration_employees set full_name=trim(p_name),phone=trim(coalesce(p_phone,'')),
      position=trim(coalesce(p_position,'')),role_id=p_role,active=p_active
    where tenant_id=v_tenant and user_id=p_user;
    if not found then raise exception 'Empleado no disponible en esta organización.' using errcode='42501'; end if;
  end if;
  delete from public.branch_memberships m using public.branches b where b.id=m.branch_id and b.tenant_id=v_tenant
    and m.user_id=p_user and not (m.branch_id=any(p_branches));
  insert into public.branch_memberships(user_id,branch_id,role,configuration_role_id,active)
  select p_user,id,'cashier',p_role,p_active from (select distinct unnest(p_branches) id) target
  on conflict(user_id,branch_id) do update set role='cashier',configuration_role_id=excluded.configuration_role_id,
    permissions='{}',active=excluded.active;
  insert into public.app_user_profiles(user_id,full_name,email,username,role_key,active)
  values(p_user,trim(p_name),v_email,v_email,'cashier',p_active)
  on conflict(user_id) do update set full_name=excluded.full_name,active=excluded.active;
  insert into public.app_user_business_unit_access(user_id,business_unit)
  values(p_user,'vinos') on conflict do nothing;
  insert into public.configuration_activity(tenant_id,actor_id,entity,target_id,action)
  values(v_tenant,p_actor,'Empleado',p_user::text,case when p_create then 'Alta' when not p_active then 'Baja' else 'Actualizado' end);
end
$$;

create or replace function public.shares_branch(p_user uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists (
   select 1 from public.branch_memberships a join public.branch_memberships b using(branch_id)
   join public.branches scope on scope.id=a.branch_id
   where a.user_id=auth.uid() and b.user_id=p_user and a.active and b.active and scope.is_active
     and a.branch_id=public.current_branch_id()
 );
$$;
