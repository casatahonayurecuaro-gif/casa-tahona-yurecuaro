-- CT-12: organization configuration and tenant-owned permission roles.
create schema if not exists tahona_private;

create table public.configuration_roles (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id),
  name text not null check(length(trim(name)) between 1 and 80),
  description text not null default '' check(length(description)<=250),
  permissions text[] not null,
  unique(tenant_id,id)
);
create unique index configuration_role_name on public.configuration_roles(tenant_id,lower(name));
alter table public.configuration_roles enable row level security;
revoke all on public.configuration_roles from public,anon,authenticated;

alter table public.branch_memberships add column configuration_role_id uuid references public.configuration_roles(id);
create table public.configuration_employees (
  tenant_id uuid not null references public.tenants(id),
  user_id uuid not null references auth.users(id),
  full_name text not null check(length(trim(full_name)) between 1 and 120),
  email text not null check(length(email) between 3 and 254),
  phone text not null default '' check(length(phone)<=40),
  position text not null default '' check(length(position)<=100),
  role_id uuid not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key(tenant_id,user_id),
  foreign key(tenant_id,role_id) references public.configuration_roles(tenant_id,id)
);
alter table public.configuration_employees enable row level security;
revoke all on public.configuration_employees from public,anon,authenticated;

create table public.configuration_activity (
  id bigint generated always as identity primary key,
  tenant_id uuid not null references public.tenants(id),
  actor_id uuid not null,
  entity text not null,
  target_id text not null,
  action text not null,
  created_at timestamptz not null default now()
);
alter table public.configuration_activity enable row level security;
revoke all on public.configuration_activity from public,anon,authenticated;

create function tahona_private.administrator_tenant(p_actor uuid,p_branch bigint)
returns uuid language sql stable security definer set search_path = '' as $$
  select b.tenant_id from public.branches b join public.branch_memberships m on b.id=m.branch_id
  where b.id=p_branch and b.is_active and m.user_id=p_actor and m.role='admin'
    and m.active and m.configuration_role_id is null
$$;

create function public.configuration_admin_tenant()
returns uuid language sql stable security definer set search_path = '' as $$
  select tahona_private.administrator_tenant(auth.uid(),public.current_branch_id())
$$;

create function tahona_private.require_configuration_admin()
returns uuid language plpgsql stable security definer set search_path = '' as $$
declare v_tenant uuid:=public.configuration_admin_tenant();
begin
  if v_tenant is null then raise exception 'Configuración requiere un administrador de la organización.' using errcode='42501'; end if;
  return v_tenant;
end
$$;

create function public.configuration_snapshot()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_tenant uuid:=tahona_private.require_configuration_admin();
begin
  return jsonb_build_object(
    'branches',(select coalesce(jsonb_agg(to_jsonb(b) order by b.is_active desc,b.name),'[]') from public.branches b where b.tenant_id=v_tenant),
    'roles',(select coalesce(jsonb_agg(to_jsonb(r) order by r.name),'[]') from public.configuration_roles r where r.tenant_id=v_tenant),
    'employees',(select coalesce(jsonb_agg(to_jsonb(e) || jsonb_build_object('branch_ids',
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

create function public.save_configuration_branch(p_id bigint,p_name text,p_code text,p_address text,p_active boolean)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_tenant uuid:=tahona_private.require_configuration_admin(); v_id bigint;
begin
  perform 1 from public.tenants where id=v_tenant for update;
  if length(trim(coalesce(p_name,''))) not between 1 and 100 or upper(trim(coalesce(p_code,''))) !~ '^[A-Z0-9][A-Z0-9-]{1,19}$'
     or length(coalesce(p_address,''))>250 or p_active is null then
    raise exception 'Ingresa un nombre y un código de 2 a 20 caracteres (letras, números o guiones).';
  end if;
  if p_id is null then
    insert into public.branches(tenant_id,name,code,address,is_active)
    values(v_tenant,trim(p_name),upper(trim(p_code)),trim(coalesce(p_address,'')),p_active) returning id into v_id;
    insert into public.branch_memberships(user_id,branch_id,role,permissions)
    select distinct m.user_id,v_id,'admin',array['*'] from public.branch_memberships m join public.branches b on b.id=m.branch_id
    where b.tenant_id=v_tenant and m.role='admin' and m.configuration_role_id is null and m.active
    on conflict do nothing;
  else
    if not p_active and p_id=public.current_branch_id() then
      raise exception 'Cambia de sucursal en el selector antes de ocultar la sucursal actual.';
    end if;
    update public.branches set name=trim(p_name),code=upper(trim(p_code)),address=trim(coalesce(p_address,'')),is_active=p_active
    where id=p_id and tenant_id=v_tenant returning id into v_id;
    if v_id is null then raise exception 'Sucursal no disponible en esta organización.' using errcode='42501'; end if;
  end if;
  insert into public.configuration_activity(tenant_id,actor_id,entity,target_id,action)
  values(v_tenant,auth.uid(),'Sucursal',v_id::text,case when p_id is null then 'Alta' when not p_active then 'Ocultada' else 'Actualizada' end);
  return v_id;
end
$$;

create function public.save_configuration_role(p_id uuid,p_name text,p_description text,p_permissions text[])
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_tenant uuid:=tahona_private.require_configuration_admin(); v_id uuid; v_permissions text[];
declare allowed constant text[]:=array[
 'ventas.view','ventas.cash','ventas.sell','ventas.edit','ventas.cancel',
 'compras.view','compras.create','compras.edit','compras.cancel','compras.suppliers',
 'productos.view','productos.catalog','productos.stock','productos.cost',
 'consumo.view','consumo.manage','inventario.view','inventario.manage','inventario.delete',
 'clientes.view','clientes.manage','reportes.view','corte.view','campanas.view','campanas.manage','campanas.send','auditorias.view'
];
begin
  if length(trim(coalesce(p_name,''))) not between 1 and 80 or length(coalesce(p_description,''))>250
     or coalesce(cardinality(p_permissions),0)=0 or not p_permissions <@ allowed then
    raise exception 'Ingresa un nombre y selecciona permisos válidos.';
  end if;
  select array_agg(distinct permission order by permission) into v_permissions from (
    select unnest(p_permissions) permission
    union select split_part(p,'.',1)||'.view' from unnest(p_permissions) p
  ) normalized;
  if p_id is null then
    insert into public.configuration_roles(tenant_id,name,description,permissions)
    values(v_tenant,trim(p_name),trim(coalesce(p_description,'')),v_permissions) returning id into v_id;
  else
    update public.configuration_roles set name=trim(p_name),description=trim(coalesce(p_description,'')),permissions=v_permissions
    where id=p_id and tenant_id=v_tenant returning id into v_id;
    if v_id is null then raise exception 'Rol no disponible en esta organización.' using errcode='42501'; end if;
  end if;
  insert into public.configuration_activity(tenant_id,actor_id,entity,target_id,action)
  values(v_tenant,auth.uid(),'Rol',v_id::text,case when p_id is null then 'Alta' else 'Actualizado' end);
  return v_id;
end
$$;

create function public.delete_configuration_role(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_tenant uuid:=tahona_private.require_configuration_admin();
begin
  if exists(select 1 from public.configuration_employees where tenant_id=v_tenant and role_id=p_id) then
    raise exception 'Reasigna a los empleados que tienen este rol antes de eliminarlo.';
  end if;
  delete from public.configuration_roles where tenant_id=v_tenant and id=p_id;
  if not found then raise exception 'Rol no disponible en esta organización.' using errcode='42501'; end if;
  insert into public.configuration_activity(tenant_id,actor_id,entity,target_id,action)
  values(v_tenant,auth.uid(),'Rol',p_id::text,'Eliminado');
end
$$;

-- For account provisioning the Next server authenticates the actor and creates the Auth account.
-- Only service_role can bind a newly created account to a managed employee record.
create function public.save_configuration_employee(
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
  if exists(select 1 from unnest(p_branches) id where id is null or not exists(
       select 1 from public.branches b where b.id=id and b.tenant_id=v_tenant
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

create function public.configuration_effective_permissions()
returns table(branch_id bigint,permissions text[],full_name text)
language sql stable security definer set search_path = '' as $$
  select m.branch_id, coalesce(r.permissions,m.permissions), p.full_name
  from public.branch_memberships m join public.branches b on b.id=m.branch_id
  left join public.configuration_roles r on r.id=m.configuration_role_id and r.tenant_id=b.tenant_id
  left join public.app_user_profiles p on p.user_id=m.user_id
  where m.user_id=auth.uid() and m.active and b.is_active
$$;

revoke all on all functions in schema tahona_private from public,anon,authenticated;
revoke all on function public.save_configuration_employee(uuid,bigint,uuid,boolean,text,text,text,uuid,bigint[],boolean) from public,anon,authenticated;
grant execute on function public.save_configuration_employee(uuid,bigint,uuid,boolean,text,text,text,uuid,bigint[],boolean) to service_role;

revoke all on function public.configuration_admin_tenant(),public.configuration_snapshot(),
 public.save_configuration_branch(bigint,text,text,text,boolean),public.save_configuration_role(uuid,text,text,text[]),
 public.delete_configuration_role(uuid),public.configuration_effective_permissions() from public,anon;
grant execute on function public.configuration_admin_tenant(),public.configuration_snapshot(),
 public.save_configuration_branch(bigint,text,text,text,boolean),public.save_configuration_role(uuid,text,text,text[]),
 public.delete_configuration_role(uuid),public.configuration_effective_permissions() to authenticated;
