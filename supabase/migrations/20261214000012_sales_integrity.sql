create function public.require_open_cash_register() returns trigger language plpgsql security invoker set search_path=public as $$ begin
 if not exists(select 1 from cash_register_sessions where branch_id=new.branch_id and cashier_user_id=auth.uid()::text and closed_at is null and (opened_at at time zone 'America/Mexico_City')::date=(now() at time zone 'America/Mexico_City')::date) then
  raise exception 'Abre la caja del día antes de vender';
 end if; return new;
end $$;
create trigger require_open_cash_register before insert on sales for each row execute function require_open_cash_register();
create function public.cancel_tahona_sale(p_sale_id uuid,p_reason text) returns void language plpgsql security invoker set search_path=public as $$
declare s sales%rowtype; i record; begin
 if nullif(trim(p_reason),'') is null then raise exception 'El motivo es obligatorio'; end if;
 select * into strict s from sales where id=p_sale_id for update;
 if s.deleted_at is not null then raise exception 'La venta ya fue eliminada'; end if;
 if exists(select 1 from vinos_consumptions where sale_id=p_sale_id) then
  perform reverse_vinos_consumption_sale(p_sale_id,auth.uid()::text,p_reason);return;
 end if;
 if exists(select 1 from credit_payments where sale_id=p_sale_id and deleted_at is null) then raise exception 'La venta tiene abonos; concílialos antes de eliminarla'; end if;
 for i in select product_id,sum(qty_base) qty from sale_items where sale_id=p_sale_id group by product_id order by product_id loop
  insert into product_stocks(branch_id,product_id,qty) values(s.branch_id,i.product_id,i.qty)
  on conflict(branch_id,product_id) do update set qty=product_stocks.qty+excluded.qty,updated_at=now();
 end loop;
 if s.customer_id is not null and s.wallet_used>0 then
  update customers set wallet_balance=wallet_balance+s.wallet_used,updated_at=now() where id=s.customer_id;
  insert into customer_wallet_movements(customer_id,amount,type,related_sale_id,notes,created_by)
   values(s.customer_id,s.wallet_used,'AJUSTE',s.id,'Reverso por eliminación de venta',auth.uid());
 end if;
 if s.promotion_id is not null then update promotions set status='ACTIVA',used_at=null,sale_id=null,redeemed_by=null where id=s.promotion_id and sale_id=s.id; end if;
 if s.coupon_code is not null then update coupons set uses=greatest(0,uses-1) where code=s.coupon_code; end if;
 update sales set deleted_at=now(),delete_note=trim(p_reason) where id=p_sale_id;
 insert into audit_logs(branch_id,user_id,action_type,entity_type,entity_id,description,justification,previous_data)
 values(s.branch_id::text,auth.uid()::text,'ELIMINAR','venta',s.id::text,'Eliminación transaccional de venta',trim(p_reason),to_jsonb(s));
end $$;
revoke execute on all functions in schema public from public,anon;
grant execute on all functions in schema public to authenticated;
