create or replace function public.save_configuration_branch(p_id bigint,p_name text,p_code text,p_address text,p_active boolean)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_tenant uuid:=tahona_private.require_configuration_admin(); v_id bigint;
begin
  perform 1 from public.tenants where id=v_tenant for update;
  -- Recheck the acting branch after acquiring the organization lock. Concurrent
  -- requests to hide each other's branches must leave one administrative branch.
  v_tenant:=tahona_private.require_configuration_admin();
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
