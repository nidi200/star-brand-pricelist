-- Multi price-list access for View Only accounts
-- Run this once in the Supabase Dashboard -> SQL editor, then deploy the
-- updated supabase/functions/admin-users/index.ts edge function.
--
-- What it does:
--   1. Adds profiles.list_ids (the price lists a View Only account may see).
--   2. Gives existing View Only accounts the list that is currently "in use",
--      so nobody loses access.
--   3. Replaces the read rules on price_lists and products:
--        Admin / Editor  -> every price list
--        View Only       -> only the lists ticked on their account
--      (A View Only account with no lists ticked sees nothing.)

-- 1. Column ------------------------------------------------------------------
alter table public.profiles add column if not exists list_ids uuid[];

-- 2. Backfill existing View Only accounts with the list in use ---------------
update public.profiles p
set list_ids = (
  select array[l2.id]
  from public.price_lists l2
  order by l2.is_current desc, l2.created_at
  limit 1
)
where p.role = 'viewer'
  and p.list_ids is null;

-- 3. Helper functions (security definer so the policies can read profiles) ---
create or replace function public.app_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.active and p.role = 'admin'
  );
$$;

create or replace function public.app_can_edit() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.active and p.role in ('admin', 'editor')
  );
$$;

create or replace function public.app_can_see_list(p_list uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.active
      and (
        p.role in ('admin', 'editor')
        or (p.role = 'viewer' and p_list = any (coalesce(p.list_ids, '{}'::uuid[])))
      )
  );
$$;

revoke all on function public.app_is_admin() from public;
revoke all on function public.app_can_edit() from public;
revoke all on function public.app_can_see_list(uuid) from public;
grant execute on function public.app_is_admin() to authenticated;
grant execute on function public.app_can_edit() to authenticated;
grant execute on function public.app_can_see_list(uuid) to authenticated;

-- 4. Replace the row-level security rules on price_lists and products --------
do $$
declare
  r record;
begin
  for r in
    select tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('price_lists', 'products')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.price_lists enable row level security;
alter table public.products enable row level security;

create policy price_lists_read on public.price_lists
  for select to authenticated
  using (public.app_can_see_list(id));

create policy price_lists_admin_write on public.price_lists
  for all to authenticated
  using (public.app_is_admin())
  with check (public.app_is_admin());

create policy products_read on public.products
  for select to authenticated
  using (public.app_can_see_list(list_id));

create policy products_editor_write on public.products
  for all to authenticated
  using (public.app_can_edit())
  with check (public.app_can_edit());

-- Ask PostgREST to reload its schema cache so the new column is visible at once.
notify pgrst, 'reload schema';
