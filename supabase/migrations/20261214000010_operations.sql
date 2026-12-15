-- Contracts discovered in the source UI and missing from the historical SQL patches.
alter table app_user_profiles add column id uuid generated always as (user_id) stored unique;
alter table app_user_permissions add column is_allowed boolean not null default true;
alter table credit_payment_evidences rename column credit_payment_id to payment_id;
alter table credit_payment_evidences add column file_name text, add column file_size_kb numeric, add column cloudinary_public_id text, add column cloudinary_resource_type text, add column uploaded_at timestamptz not null default now();
-- Scope-aware purchase stock: arrivals increase stock; cancellation reverses it once.
create function public.purchase_item_stock() returns trigger language plpgsql security invoker set search_path=public as $$
declare b bigint;
begin
 select branch_id into strict b from purchases where id=new.purchase_id and deleted_at is null;
 insert into product_stocks(branch_id,product_id,qty) values(b,new.product_id,new.qty_base)
 on conflict(branch_id,product_id) do update set qty=product_stocks.qty+excluded.qty,updated_at=now();
 update products set purchase_cost=new.cost_per_unit/new.factor_used where id=new.product_id;
 return new;
end $$;
create trigger purchase_item_stock after insert on purchase_items for each row execute function purchase_item_stock();
create function public.reverse_purchase_stock() returns trigger language plpgsql security invoker set search_path=public as $$
declare r record; begin
 if old.deleted_at is null and new.deleted_at is not null then
  if nullif(trim(new.delete_note),'') is null then raise exception 'Indica el motivo de eliminación'; end if;
  for r in select product_id,sum(qty_base) qty from purchase_items where purchase_id=old.id group by product_id order by product_id loop
   update product_stocks set qty=qty-r.qty,updated_at=now() where product_id=r.product_id and branch_id=old.branch_id;
  end loop;
 end if;
 return new;
end $$;
create trigger reverse_purchase_stock before update on purchases for each row execute function reverse_purchase_stock();
create function public.create_tahona_purchase(p_input jsonb) returns uuid language plpgsql security invoker set search_path=public as $$
declare p uuid; i jsonb; total numeric; begin
 if jsonb_typeof(p_input->'items')<>'array' or jsonb_array_length(p_input->'items')=0 then raise exception 'Agrega productos'; end if;
 select sum((x->>'qty')::numeric*(x->>'cost_per_unit')::numeric) into total from jsonb_array_elements(p_input->'items') x;
 insert into purchases(branch_id,supplier_id,reference,purchase_date,total,notes,is_credit,created_by)
 values((p_input->>'branch_id')::bigint,nullif(p_input->>'supplier_id','')::uuid,p_input->>'reference',coalesce(nullif(p_input->>'purchase_date','')::date,current_date),total,p_input->>'notes',coalesce((p_input->>'is_credit')::boolean,false),auth.uid()) returning id into p;
 for i in select * from jsonb_array_elements(p_input->'items') loop
  insert into purchase_items(purchase_id,product_id,product_uom_id,qty,factor_used,qty_base,cost_per_unit,subtotal)
  values(p,(i->>'product_id')::uuid,nullif(i->>'product_uom_id','')::uuid,(i->>'qty')::numeric,coalesce((i->>'factor_to_base')::numeric,1),(i->>'qty')::numeric*coalesce((i->>'factor_to_base')::numeric,1),(i->>'cost_per_unit')::numeric,(i->>'qty')::numeric*(i->>'cost_per_unit')::numeric);
 end loop;
 return p;
end $$;
-- Validate arithmetic and balances while holding the customer lock before the legacy atomic sale.
create function public.validate_tahona_sale() returns trigger language plpgsql security invoker set search_path=public as $$
declare c customers%rowtype; credit jsonb; begin
 if new.created_by <> auth.uid() then raise exception 'Usuario de venta inválido'; end if;
 if new.subtotal<0 or new.discount_amount<0 or new.discount_amount>new.subtotal or abs(new.total-(new.subtotal-new.discount_amount))>0.01 then raise exception 'Totales de venta inválidos'; end if;
 if new.wallet_used<0 or new.credit_used<0 or new.wallet_used>new.total or new.credit_used>new.total then raise exception 'Saldo inválido'; end if;
 if new.wallet_used>0 or new.credit_used>0 then
  select * into strict c from customers where id=new.customer_id for update;
  if new.wallet_used>0 and (not c.wallet_enabled or new.wallet_used>c.wallet_balance) then raise exception 'Saldo de monedero insuficiente'; end if;
  if new.credit_used>0 then
   credit:=vinos_consumption_credit(c.id);
   if new.credit_used>(credit->>'available')::numeric or (credit->>'overdue')::boolean or (credit->>'unknown_due_dates')::boolean then raise exception 'Crédito insuficiente o vencido'; end if;
  end if;
 end if;
 return new;
end $$;
create trigger validate_tahona_sale before insert on sales for each row execute function validate_tahona_sale();
-- Server snapshot prevents forged audit actors; audit rows remain immutable under RLS.
create function public.audit_actor() returns trigger language plpgsql security invoker set search_path=public as $$ begin
 new.user_id:=auth.uid()::text; new.timestamp:=now(); return new;
end $$;
create trigger audit_actor before insert on audit_logs for each row execute function audit_actor();
create function public.customer_sale_stats() returns trigger language plpgsql security invoker set search_path=public as $$ begin
 if new.customer_id is not null then
  update customers set total_purchase_count=(select count(*) from sales where customer_id=new.customer_id and deleted_at is null),
   total_spent=(select coalesce(sum(total),0) from sales where customer_id=new.customer_id and deleted_at is null),
   last_purchase_date=(select max(created_at) from sales where customer_id=new.customer_id and deleted_at is null),
   avg_ticket=(select coalesce(avg(total),0) from sales where customer_id=new.customer_id and deleted_at is null),
   ltv=(select coalesce(sum(total),0) from sales where customer_id=new.customer_id and deleted_at is null),updated_at=now()
  where id=new.customer_id;
 end if; return new;
end $$;
create trigger customer_sale_stats after insert or update on sales for each row execute function customer_sale_stats();
revoke execute on all functions in schema public from public,anon;
grant execute on all functions in schema public to authenticated;
