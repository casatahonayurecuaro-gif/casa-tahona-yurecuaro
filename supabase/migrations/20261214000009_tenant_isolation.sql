-- SDD-002: fail-closed tenant + selected branch isolation, including legacy RPCs.
-- Child rows carry scope automatically and composite FK constraints reject cross-branch links.
do $$ declare t record; p record; begin
 for t in select tablename from pg_tables where schemaname='public' and tablename not in ('tenants','branches','branch_memberships','app_user_profiles','app_user_business_unit_access','app_user_permissions') loop
  execute format('alter table public.%I add column tenant_id uuid not null default public.current_tenant_id() references public.tenants(id)',t.tablename);
  execute format('alter table public.%I add column scope_branch_id bigint not null default public.current_branch_id()',t.tablename);
  execute format('alter table public.%I add constraint %I foreign key(tenant_id,scope_branch_id) references public.branches(tenant_id,id)',t.tablename,t.tablename||'_scope_fkey');
  execute format('alter table public.%I enable row level security',t.tablename);
  for p in select policyname from pg_policies where schemaname='public' and tablename=t.tablename loop
   execute format('drop policy %I on public.%I',p.policyname,t.tablename);
  end loop;
  execute format('create policy scoped_read on public.%I for select to authenticated using (tenant_id=public.current_tenant_id() and scope_branch_id=public.current_branch_id())',t.tablename);
  execute format('create policy scoped_insert on public.%I for insert to authenticated with check (tenant_id=public.current_tenant_id() and scope_branch_id=public.current_branch_id() and public.can_write_branch())',t.tablename);
  if t.tablename not in ('audit_logs','vinos_consumption_edits','vinos_consumption_movements') then
   execute format('create policy scoped_update on public.%I for update to authenticated using (tenant_id=public.current_tenant_id() and scope_branch_id=public.current_branch_id() and public.can_write_branch()) with check (tenant_id=public.current_tenant_id() and scope_branch_id=public.current_branch_id() and public.can_write_branch())',t.tablename);
   execute format('create policy scoped_delete on public.%I for delete to authenticated using (tenant_id=public.current_tenant_id() and scope_branch_id=public.current_branch_id() and public.can_write_branch())',t.tablename);
  end if;
  execute format('revoke all on public.%I from anon',t.tablename);
  execute format('grant select,insert,update,delete on public.%I to authenticated',t.tablename);
  if exists(select 1 from information_schema.columns where table_schema='public' and table_name=t.tablename and column_name='branch_id') then
   execute format('alter table public.%I add constraint %I check (branch_id::text=scope_branch_id::text)',t.tablename,t.tablename||'_branch_scope_check');
   execute format('alter table public.%I alter column branch_id set default public.current_branch_id()',t.tablename);
  end if;
  if exists(select 1 from information_schema.columns where table_schema='public' and table_name=t.tablename and column_name='id') then
   execute format('alter table public.%I add constraint %I unique(tenant_id,scope_branch_id,id)',t.tablename,t.tablename||'_scoped_id_key');
  end if;
 end loop;
end $$;
-- Preserve original FK names used by PostgREST while extending their scope.
do $$ declare fk record; begin
 for fk in
  select c.conname, c.conrelid::regclass as child,c.confrelid::regclass as parent,
    a.attname as child_col, b.attname as parent_col, c.confdeltype
  from pg_constraint c
  join pg_attribute a on a.attrelid=c.conrelid and a.attnum=c.conkey[1]
  join pg_attribute b on b.attrelid=c.confrelid and b.attnum=c.confkey[1]
  join pg_namespace ns on ns.oid=c.connamespace
  where c.contype='f' and array_length(c.conkey,1)=1 and ns.nspname='public'
    and exists(select 1 from pg_attribute where attrelid=c.conrelid and attname='scope_branch_id')
    and exists(select 1 from pg_attribute where attrelid=c.confrelid and attname='scope_branch_id')
 loop
  execute format('alter table %s drop constraint %I',fk.child,fk.conname);
  execute format('alter table %s add constraint %I foreign key(tenant_id,scope_branch_id,%I) references %s(tenant_id,scope_branch_id,%I)%s',fk.child,fk.conname,fk.child_col,fk.parent,fk.parent_col,case when fk.confdeltype='c' then ' on delete cascade' else '' end);
 end loop;
end $$;
-- Per-branch uniqueness for catalog codes; IDs remain globally unique.
create unique index products_scope_sku on products(tenant_id,scope_branch_id,sku);
create unique index promotions_scope_code on promotions(tenant_id,scope_branch_id,code);
create unique index coupons_scope_code on coupons(tenant_id,scope_branch_id,code);
create function public.shares_branch(p_user uuid) returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from branch_memberships a join branch_memberships b using(branch_id) where a.user_id=auth.uid() and b.user_id=p_user and a.active and b.active and a.branch_id=current_branch_id());
$$;
do $$ declare t text; begin
 foreach t in array array['app_user_profiles','app_user_business_unit_access','app_user_permissions'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy branch_user_read on %I for select to authenticated using(public.shares_branch(user_id))',t);
  execute format('revoke all on %I from anon,authenticated',t);
  execute format('grant select on %I to authenticated',t);
 end loop;
end $$;
-- Remove implicit PUBLIC/anon RPC execution; callers keep RLS (security invoker).
do $$ declare f record; begin
 for f in select p.oid::regprocedure as signature from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.prokind='f' loop
  execute format('revoke execute on function %s from public,anon',f.signature);
  execute format('grant execute on function %s to authenticated',f.signature);
 end loop;
end $$;
grant usage,select on all sequences in schema public to authenticated;
-- Product adjustment matches the existing service contract.
create function public.adjust_product_stock(p_branch_id bigint,p_product_id uuid,p_new_qty numeric,p_reason text) returns void
language plpgsql security invoker set search_path=public as $$
begin
 if p_new_qty < 0 then raise exception 'Existencias negativas no permitidas'; end if;
 insert into product_stocks(branch_id,product_id,qty) values(p_branch_id,p_product_id,p_new_qty)
 on conflict(branch_id,product_id) do update set qty=excluded.qty,updated_at=now();
end $$;
revoke execute on function public.adjust_product_stock(bigint,uuid,numeric,text) from public,anon;
grant execute on function public.adjust_product_stock(bigint,uuid,numeric,text) to authenticated;
