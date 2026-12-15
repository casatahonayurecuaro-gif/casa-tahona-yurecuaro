insert into public.tenants(id,name) values ('11111111-1111-4111-8111-111111111111','Casa Tahona') on conflict do nothing;
insert into public.branches(id,tenant_id,code,name,address) values (1,'11111111-1111-4111-8111-111111111111','YUR-01','Yurécuaro','Yurécuaro, Michoacán, México') on conflict do nothing;
select setval(pg_get_serial_sequence('public.branches','id'),greatest((select max(id) from public.branches),1));
