insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('tahona-documents','tahona-documents',false,10485760,array['image/jpeg','image/png','image/webp','application/pdf']) on conflict do nothing;
-- Path: tenant UUID / branch numeric ID / random UUID.ext. Storage does not forward custom branch headers.
create function public.can_access_storage_path(p_path text,p_write boolean default false) returns boolean
language sql stable security definer set search_path=public as $$
 select exists(select 1 from branches b join branch_memberships m on m.branch_id=b.id
 where b.tenant_id::text=split_part(p_path,'/',1) and b.id::text=split_part(p_path,'/',2)
 and m.user_id=auth.uid() and m.active and b.is_active and (not p_write or m.role in ('admin','cashier','warehouse')));
$$;
revoke execute on function public.can_access_storage_path(text,boolean) from public,anon;
grant execute on function public.can_access_storage_path(text,boolean) to authenticated;
create policy tahona_documents_read on storage.objects for select to authenticated using(bucket_id='tahona-documents' and public.can_access_storage_path(name));
create policy tahona_documents_insert on storage.objects for insert to authenticated with check(bucket_id='tahona-documents' and public.can_access_storage_path(name,true));
create policy tahona_documents_delete on storage.objects for delete to authenticated using(bucket_id='tahona-documents' and public.can_access_storage_path(name,true));
