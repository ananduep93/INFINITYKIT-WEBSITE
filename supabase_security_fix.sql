-- ==========================================================================
-- INFINITY KIT: SUPABASE SECURITY FIX (December 2026)
-- Run this once in the Supabase dashboard -> SQL Editor.
-- It is safe to run more than once.
--
-- Fixes two problems in the profiles table:
--   1. A signed-in user could update their own "role" column to 'admin'.
--   2. Anyone with the public anon key could read every user's email.
-- ==========================================================================

-- ─── 1. Helper: is the current user an admin? ──────────────────────────────
-- "security definer" lets this function read profiles without going through
-- the profiles policies again (which would otherwise loop forever).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ─── 2. Profiles: users read only their own row (admins read all) ──────────
drop policy if exists "Public profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can view their own profile" on public.profiles;

create policy "Users can view their own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

-- ─── 3. Profiles: users update only their own row ──────────────────────────
drop policy if exists "Users can update their own profiles" on public.profiles;

create policy "Users can update their own profiles" on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ─── 4. Nobody can change a role from the website ──────────────────────────
-- Requests from the browser carry the 'anon' or 'authenticated' role and are
-- blocked. You can still change roles yourself from the SQL Editor or with the
-- service role key.
create or replace function public.prevent_role_self_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role
     and coalesce(auth.jwt() ->> 'role', '') in ('anon', 'authenticated') then
    raise exception 'Changing the role column is not allowed';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_change on public.profiles;

create trigger profiles_prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_role_self_change();

-- ─── 5. New signups are always plain users ─────────────────────────────────
-- The old trigger granted 'admin' to anyone who registered one of two email
-- addresses, which is only safe if you verifiably own both. Promote admins by
-- hand instead:  update public.profiles set role = 'admin' where email = '...';
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name, photo_url, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', 'User'),
    coalesce(new.raw_user_meta_data->>'avatar_url', ''),
    'user'
  );
  return new;
end;
$$ language plpgsql security definer;
