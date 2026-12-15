-- The Supabase database role does not own schema auth, so it cannot grant schema
-- access to the operational executor. Expose only the caller identity it needs.
create function public.tahona_workflow_actor_id()
returns uuid language sql stable security definer set search_path='' as $$
  select auth.uid()
$$;

revoke all on function public.tahona_workflow_actor_id() from public,anon;
grant execute on function public.tahona_workflow_actor_id() to authenticated,tahona_workflow;

do $$
declare
  operation regprocedure;
begin
  foreach operation in array array[
    'public.create_vinos_sale_atomic(jsonb,jsonb)'::regprocedure,
    'public.create_vinos_consumption(jsonb)'::regprocedure,
    'public.edit_vinos_consumption(jsonb)'::regprocedure,
    'public.settle_vinos_consumption(uuid,text,text,jsonb)'::regprocedure,
    'public.cancel_vinos_consumption(uuid,text,text)'::regprocedure,
    'public.reverse_vinos_consumption_sale(uuid,text,text)'::regprocedure,
    'public.validate_tahona_sale()'::regprocedure,
    'public.require_open_cash_register()'::regprocedure,
    'public.audit_actor()'::regprocedure,
    'tahona_private.create_tahona_purchase(jsonb)'::regprocedure,
    'tahona_private.cancel_tahona_sale(uuid,text)'::regprocedure
  ]
  loop
    execute replace(pg_get_functiondef(operation),'auth.uid()','public.tahona_workflow_actor_id()');
  end loop;
end
$$;
