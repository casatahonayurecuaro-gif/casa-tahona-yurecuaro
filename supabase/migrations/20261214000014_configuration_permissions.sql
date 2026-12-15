-- Operational authorization for configurable roles. Dependencies may be read by several modules.
create function tahona_private.branch_allows(p_branch bigint,p_keys text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.branch_memberships m join public.branches b on b.id=m.branch_id
    left join public.configuration_roles r on r.tenant_id=b.tenant_id and r.id=m.configuration_role_id
    where m.user_id=auth.uid() and m.branch_id=p_branch and m.active and b.is_active
      and (m.role='admin' and m.configuration_role_id is null or r.permissions && p_keys
        or m.configuration_role_id is null and (
          (m.role in ('cashier','warehouse') and (m.permissions @> array['*'] or exists (
            select 1 from unnest(m.permissions) k where k like '/vinos/%'
              and split_part(replace(replace(k,'/vinos/corte-personalizado','/vinos/corte'),'/vinos/',''),'.',1)
                  in (select split_part(a,'.',1) from unnest(p_keys) a)
          ))) or (m.role='viewer' and exists (
            select 1 from unnest(p_keys) a where a like '%.view'
              and (m.permissions @> array['*'] or
                (case split_part(a,'.',1) when 'corte' then '/vinos/corte-personalizado'
                 else '/vinos/'||split_part(a,'.',1) end)=any(m.permissions))
          ))
        ))
  )
$$;

create function public.branch_has_permissions(p_keys text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select tahona_private.branch_allows(public.current_branch_id(),p_keys)
$$;
revoke all on function public.branch_has_permissions(text[]) from public,anon;
grant execute on function public.branch_has_permissions(text[]) to authenticated;
revoke all on function tahona_private.branch_allows(bigint,text[]) from public,anon,authenticated;

-- A scoped executor is only reachable through the vetted operational RPCs. It cannot bypass RLS.
create role tahona_workflow nologin nobypassrls;
grant tahona_workflow to postgres;
grant usage on schema public,auth,tahona_private to tahona_workflow;
grant create on schema public to tahona_workflow;
grant usage,select on all sequences in schema public to tahona_workflow;
grant execute on function public.current_branch_id(),public.current_tenant_id(),public.branch_has_permissions(text[]),
 public.vinos_consumption_credit(uuid) to tahona_workflow;

do $$
declare t record; write_rule text; read_rule text;
declare scope text:='tenant_id=(select public.current_tenant_id()) and scope_branch_id=(select public.current_branch_id())';
declare general_read constant text[]:=array['ventas.view','compras.view','productos.view','consumo.view','inventario.view','clientes.view','reportes.view','corte.view','campanas.view'];
begin
  for t in select * from (values
    ('products',null::text[],'{productos.catalog}'),
    ('product_uoms','{ventas.view,compras.view,productos.view,consumo.view}','{productos.catalog}'),
    ('uoms',null,'{productos.catalog}'),
    ('brands','{productos.view,compras.view}','{productos.catalog}'),
    ('categories',null,'{productos.catalog}'),
    ('suppliers','{compras.view}','{compras.suppliers}'),
    ('product_stocks','{ventas.view,compras.view,productos.view,consumo.view,inventario.view,reportes.view}','{productos.catalog}'),
    ('purchases','{compras.view,productos.view,ventas.view,consumo.view,reportes.view}','{compras.edit,compras.cancel,productos.cost}'),
    ('purchase_items','{compras.view,productos.view,ventas.view,consumo.view,reportes.view}','{productos.cost}'),
    ('cash_register_sessions','{ventas.view,consumo.view,reportes.view,corte.view}','{ventas.cash}'),
    ('sales','{ventas.view,consumo.view,clientes.view,reportes.view,corte.view}','{ventas.edit}'),
    ('sale_items','{ventas.view,clientes.view,productos.view,reportes.view,corte.view}','{}'),
    ('coupons','{ventas.view,campanas.view}','{campanas.manage}'),
    ('promotions','{ventas.view,campanas.view}','{campanas.send}'),
    ('customers','{ventas.view,consumo.view,clientes.view,reportes.view,campanas.view}','{clientes.manage,ventas.edit}'),
    ('customer_addresses','{ventas.view,clientes.view}','{clientes.manage}'),
    ('customer_documents','{clientes.view}','{clientes.manage}'),
    ('customer_wallet_movements','{ventas.view,clientes.view}','{clientes.manage,ventas.edit}'),
    ('credit_payments','{ventas.view,consumo.view,clientes.view}','{clientes.manage}'),
    ('credit_payment_evidences','{clientes.view}','{clientes.manage}'),
    ('campaigns','{campanas.view}','{campanas.manage,campanas.send}'),
    ('campaign_sends','{campanas.view}','{campanas.send}'),
    ('audit_logs','{auditorias.view}','{}'),
    ('vinos_consumptions','{consumo.view,ventas.view,productos.view}','{}'),
    ('vinos_consumption_items','{consumo.view,ventas.view,productos.view}','{}'),
    ('vinos_consumption_movements','{consumo.view,productos.view}','{}'),
    ('vinos_consumption_edits','{consumo.view}','{}'),
    ('vinos_physical_inventories','{inventario.view}','{inventario.manage}'),
    ('vinos_physical_inventory_items','{inventario.view}','{}')
  ) as def(name,reads,writes)
  loop
    execute format('grant select,insert,update,delete on public.%I to tahona_workflow',t.name);
    execute format('create policy workflow_scope on public.%I for all to tahona_workflow using (%s) with check (%s)',t.name,scope,scope);
    execute format('drop policy if exists scoped_read on public.%I',t.name);
    execute format('drop policy if exists scoped_insert on public.%I',t.name);
    execute format('drop policy if exists scoped_update on public.%I',t.name);
    execute format('drop policy if exists scoped_delete on public.%I',t.name);
    read_rule:=format('%s and (select public.branch_has_permissions(%L::text[]))', scope,coalesce(t.reads::text,general_read::text));
    execute format('create policy permission_read on public.%I for select to authenticated using (%s)',t.name,read_rule);
    if t.name='audit_logs' then
      execute format('create policy permission_insert on public.audit_logs for insert to authenticated with check (%s and user_id=auth.uid()::text and (select public.branch_has_permissions(%L::text[])))',scope,
        '{ventas.cash,ventas.sell,ventas.edit,ventas.cancel,compras.create,compras.edit,compras.cancel,compras.suppliers,productos.catalog,productos.stock,productos.cost,consumo.manage,inventario.manage,inventario.delete,clientes.manage,campanas.manage,campanas.send}');
      continue;
    end if;
    write_rule:=format('%s and (select public.branch_has_permissions(%L::text[]))',scope,t.writes);
    if t.name not in ('sales','purchases','purchase_items','vinos_consumptions','vinos_consumption_items','vinos_consumption_edits','vinos_consumption_movements','vinos_physical_inventory_items','sale_items') then
      execute format('create policy permission_insert on public.%I for insert to authenticated with check (%s)',t.name,write_rule);
    end if;
    if t.name not in ('vinos_consumptions','vinos_consumption_items','vinos_consumption_edits','vinos_consumption_movements','vinos_physical_inventory_items','sale_items') then
      execute format('create policy permission_update on public.%I for update to authenticated using (%s) with check (%s)',t.name,write_rule,write_rule);
    end if;
    if t.name in ('categories','brands','uoms','product_uoms','customer_addresses','customer_documents','credit_payment_evidences') then
      execute format('create policy permission_delete on public.%I for delete to authenticated using (%s)',t.name,write_rule);
    end if;
  end loop;
end
$$;

create policy inventory_delete_permission on public.vinos_physical_inventories for delete to authenticated using(
  tenant_id=(select public.current_tenant_id()) and scope_branch_id=(select public.current_branch_id())
  and (select public.branch_has_permissions(array['inventario.delete']))
);

-- Branch-scope remains mandatory for private document reads and writes.
create or replace function public.can_access_storage_path(p_path text,p_write boolean default false)
returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.branches b
    where b.tenant_id::text=split_part(p_path,'/',1) and b.id::text=split_part(p_path,'/',2)
      and tahona_private.branch_allows(b.id,case when p_write then array['clientes.manage'] else array['clientes.view'] end))
$$;

-- Shared tables grant only the columns needed by each direct operation.
create function tahona_private.check_configuration_write()
returns trigger language plpgsql security invoker set search_path = '' as $$
declare old_row jsonb; new_row jsonb; allowed text[]; direct_admin boolean;
begin
  if current_user <> 'authenticated' then return new; end if;
  direct_admin:=public.configuration_admin_tenant() is not null;
  if direct_admin then return new; end if;
  if tg_op='UPDATE' then old_row:=to_jsonb(old); end if;
  new_row:=to_jsonb(new);
  if tg_table_name='cash_register_sessions' then
    if new_row->>'cashier_user_id' <> auth.uid()::text or (tg_op='UPDATE' and old_row->>'cashier_user_id'<>auth.uid()::text)
    then raise exception 'Solo puedes operar tu propia caja.' using errcode='42501'; end if;
  elsif tg_table_name='product_stocks' then
    if tg_op<>'INSERT' or (new_row->>'qty')::numeric<>0
    then raise exception 'Usa la operación de ajuste para modificar existencias.' using errcode='42501'; end if;
  elsif tg_table_name='sales' then
    allowed:=array['payment_method','wallet_used','credit_used','payment_type_audit','credit_due_date'];
  elsif tg_table_name='customers' and not public.branch_has_permissions(array['clientes.manage']) then
    allowed:=array['wallet_balance','updated_at'];
  elsif tg_table_name='purchases' then
    if new_row->'deleted_at' is distinct from old_row->'deleted_at' then
      if not public.branch_has_permissions(array['compras.cancel']) or old_row->>'deleted_at' is not null
      then raise exception 'No tienes permiso para cancelar compras.' using errcode='42501'; end if;
      allowed:=array['deleted_at','delete_note'];
    else
      allowed:=array[]::text[];
      if public.branch_has_permissions(array['compras.edit']) then allowed:=allowed||array['supplier_id','reference','purchase_date','notes','is_credit']; end if;
      if public.branch_has_permissions(array['productos.cost']) then allowed:=allowed||array['total']; end if;
    end if;
  elsif tg_table_name='purchase_items' then
    allowed:=array['cost_per_unit','subtotal'];
  elsif tg_table_name='campaigns' and not public.branch_has_permissions(array['campanas.manage']) then
    allowed:=array['status','sent_at','sent_count','failed_count'];
  end if;
  if allowed is not null and (tg_op<>'UPDATE' or (new_row-allowed) is distinct from (old_row-allowed)) then
    raise exception 'El permiso asignado no permite esta modificación.' using errcode='42501';
  end if;
  return new;
end
$$;

do $$
declare item text;
begin
  foreach item in array array['cash_register_sessions','product_stocks','sales','customers','purchases','purchase_items','campaigns']
  loop
    execute format('create trigger enforce_configured_write before insert or update on public.%I for each row execute function tahona_private.check_configuration_write()',item);
  end loop;
end
$$;

-- Purchase cancellation has a stock side effect and authorized stock updates happen within its trigger.
alter function public.reverse_purchase_stock() security definer;
alter function public.reverse_purchase_stock() owner to tahona_workflow;
revoke execute on function public.reverse_purchase_stock() from public,anon,authenticated;

-- The original operations keep their implementation and execute only through the guarded entry points below.
alter function public.create_vinos_sale_atomic(jsonb,jsonb) set schema tahona_private;
alter function public.cancel_tahona_sale(uuid,text) set schema tahona_private;
alter function public.close_expired_cash_register_sessions(bigint) set schema tahona_private;
alter function public.create_tahona_purchase(jsonb) set schema tahona_private;
alter function public.adjust_product_stock(bigint,uuid,numeric,text) set schema tahona_private;
alter function public.create_vinos_consumption(jsonb) set schema tahona_private;
alter function public.edit_vinos_consumption(jsonb) set schema tahona_private;
alter function public.settle_vinos_consumption(uuid,text,text,jsonb) set schema tahona_private;
alter function public.cancel_vinos_consumption(uuid,text,text) set schema tahona_private;
alter function public.reverse_vinos_consumption_sale(uuid,text,text) set schema tahona_private;
alter function public.save_vinos_physical_inventory_capture(uuid,jsonb,uuid[]) set schema tahona_private;

revoke all on all functions in schema tahona_private from public,anon,authenticated;

grant execute on function tahona_private.create_vinos_sale_atomic(jsonb,jsonb) to tahona_workflow;
create function public.create_vinos_sale_atomic(p_sale jsonb,p_items jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['ventas.sell']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  return tahona_private.create_vinos_sale_atomic(p_sale||jsonb_build_object('created_by',auth.uid()),p_items);
end
$$;
alter function public.create_vinos_sale_atomic(jsonb,jsonb) owner to tahona_workflow;
revoke all on function public.create_vinos_sale_atomic(jsonb,jsonb) from public,anon;
grant execute on function public.create_vinos_sale_atomic(jsonb,jsonb) to authenticated;

grant execute on function tahona_private.cancel_tahona_sale(uuid,text) to tahona_workflow;
create function public.cancel_tahona_sale(p_sale_id uuid,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['ventas.cancel']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  perform tahona_private.cancel_tahona_sale(p_sale_id,p_reason);
end
$$;
alter function public.cancel_tahona_sale(uuid,text) owner to tahona_workflow;
revoke all on function public.cancel_tahona_sale(uuid,text) from public,anon;
grant execute on function public.cancel_tahona_sale(uuid,text) to authenticated;

grant execute on function tahona_private.close_expired_cash_register_sessions(bigint) to tahona_workflow;
create function public.close_expired_cash_register_sessions(p_branch_id bigint default null)
returns integer language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['ventas.cash']) then
    return 0;
  end if;
  return tahona_private.close_expired_cash_register_sessions(p_branch_id);
end
$$;
alter function public.close_expired_cash_register_sessions(bigint) owner to tahona_workflow;
revoke all on function public.close_expired_cash_register_sessions(bigint) from public,anon;
grant execute on function public.close_expired_cash_register_sessions(bigint) to authenticated;

grant execute on function tahona_private.create_tahona_purchase(jsonb) to tahona_workflow;
create function public.create_tahona_purchase(p_input jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['compras.create']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  return tahona_private.create_tahona_purchase(p_input);
end
$$;
alter function public.create_tahona_purchase(jsonb) owner to tahona_workflow;
revoke all on function public.create_tahona_purchase(jsonb) from public,anon;
grant execute on function public.create_tahona_purchase(jsonb) to authenticated;

grant execute on function tahona_private.adjust_product_stock(bigint,uuid,numeric,text) to tahona_workflow;
create function public.adjust_product_stock(p_branch_id bigint,p_product_id uuid,p_new_qty numeric,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['productos.stock']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  perform tahona_private.adjust_product_stock(p_branch_id,p_product_id,p_new_qty,p_reason);
end
$$;
alter function public.adjust_product_stock(bigint,uuid,numeric,text) owner to tahona_workflow;
revoke all on function public.adjust_product_stock(bigint,uuid,numeric,text) from public,anon;
grant execute on function public.adjust_product_stock(bigint,uuid,numeric,text) to authenticated;

grant execute on function tahona_private.create_vinos_consumption(jsonb) to tahona_workflow;
create function public.create_vinos_consumption(p_input jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['consumo.manage']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  return tahona_private.create_vinos_consumption(p_input||jsonb_build_object('actor_id',auth.uid()));
end
$$;
alter function public.create_vinos_consumption(jsonb) owner to tahona_workflow;
revoke all on function public.create_vinos_consumption(jsonb) from public,anon;
grant execute on function public.create_vinos_consumption(jsonb) to authenticated;

grant execute on function tahona_private.edit_vinos_consumption(jsonb) to tahona_workflow;
create function public.edit_vinos_consumption(p_input jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['consumo.manage']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  return tahona_private.edit_vinos_consumption(p_input||jsonb_build_object('actor_id',auth.uid()));
end
$$;
alter function public.edit_vinos_consumption(jsonb) owner to tahona_workflow;
revoke all on function public.edit_vinos_consumption(jsonb) from public,anon;
grant execute on function public.edit_vinos_consumption(jsonb) to authenticated;

grant execute on function tahona_private.settle_vinos_consumption(uuid,text,text,jsonb) to tahona_workflow;
create function public.settle_vinos_consumption(p_id uuid,p_actor_id text,p_payment text,p_returns jsonb)
returns uuid language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['consumo.manage']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  return tahona_private.settle_vinos_consumption(p_id,auth.uid()::text,p_payment,p_returns);
end
$$;
alter function public.settle_vinos_consumption(uuid,text,text,jsonb) owner to tahona_workflow;
revoke all on function public.settle_vinos_consumption(uuid,text,text,jsonb) from public,anon;
grant execute on function public.settle_vinos_consumption(uuid,text,text,jsonb) to authenticated;

grant execute on function tahona_private.cancel_vinos_consumption(uuid,text,text) to tahona_workflow;
create function public.cancel_vinos_consumption(p_id uuid,p_actor_id text,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['consumo.manage']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  perform tahona_private.cancel_vinos_consumption(p_id,auth.uid()::text,p_reason);
end
$$;
alter function public.cancel_vinos_consumption(uuid,text,text) owner to tahona_workflow;
revoke all on function public.cancel_vinos_consumption(uuid,text,text) from public,anon;
grant execute on function public.cancel_vinos_consumption(uuid,text,text) to authenticated;

grant execute on function tahona_private.reverse_vinos_consumption_sale(uuid,text,text) to tahona_workflow;
create function public.reverse_vinos_consumption_sale(p_sale_id uuid,p_actor_id text,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['ventas.cancel']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  perform tahona_private.reverse_vinos_consumption_sale(p_sale_id,auth.uid()::text,p_reason);
end
$$;
alter function public.reverse_vinos_consumption_sale(uuid,text,text) owner to tahona_workflow;
revoke all on function public.reverse_vinos_consumption_sale(uuid,text,text) from public,anon;
grant execute on function public.reverse_vinos_consumption_sale(uuid,text,text) to authenticated;

grant execute on function tahona_private.save_vinos_physical_inventory_capture(uuid,jsonb,uuid[]) to tahona_workflow;
create function public.save_vinos_physical_inventory_capture(p_inventory_id uuid,p_items jsonb default '[]'::jsonb,p_delete_item_ids uuid[] default '{}'::uuid[])
returns void language plpgsql security definer set search_path='' as $$
begin
  if not public.branch_has_permissions(array['inventario.manage']) then
    raise exception 'Tu rol no permite esta operación.' using errcode='42501';
  end if;
  perform tahona_private.save_vinos_physical_inventory_capture(p_inventory_id,p_items,p_delete_item_ids);
end
$$;
alter function public.save_vinos_physical_inventory_capture(uuid,jsonb,uuid[]) owner to tahona_workflow;
revoke all on function public.save_vinos_physical_inventory_capture(uuid,jsonb,uuid[]) from public,anon;
grant execute on function public.save_vinos_physical_inventory_capture(uuid,jsonb,uuid[]) to authenticated;

-- Canceling a linked sale calls the guarded consumption reversal internally.
grant execute on function public.reverse_vinos_consumption_sale(uuid,text,text) to tahona_workflow;
revoke create on schema public from tahona_workflow;
