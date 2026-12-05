-- ============================================================================
-- Campus Connect — Canonical PostgreSQL & Supabase Security Schema
-- ============================================================================
-- Target: Fresh, empty Supabase project ("campus-connect")
-- Status: Canonical schema (consolidates all platform & Campus Groups tables).
-- Note: Do NOT execute automatically; review and run in Supabase SQL Editor or
--       via Supabase CLI migrations when ready.
--
-- Security Architecture Summary:
-- 1. Frontend code MUST ONLY use VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.
-- 2. NEVER expose SUPABASE_SERVICE_ROLE_KEY in frontend/client code.
-- 3. `anon` and `public` have ZERO table privileges on internal tables.
-- 4. All guard triggers run as SECURITY INVOKER (`current_user` = caller role),
--    while trusted internal synchronizers (counters, seat locks, profile sync)
--    run as SECURITY DEFINER owned by `postgres` with locked `search_path`.
-- 5. Private PII (`profiles.email`, `student_id`, `advisor_name`, `preferences`)
--    is isolated to `profiles` (owner + admin only); non-PII public display
--    metadata is served via `public_profiles` and `public_profile_directory`.
-- ============================================================================

create extension if not exists pgcrypto;

-- ============================================================================
-- 1. PROFILES (Private account & PII, linked 1:1 with auth.users)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  student_id text unique,
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  email text unique,
  avatar_initials text not null default '' check (char_length(avatar_initials) <= 8),
  avatar_url text check (avatar_url is null or avatar_url !~* '^\s*(javascript|data|vbscript):'),
  department text not null default 'General' check (char_length(trim(department)) between 1 and 80),
  academic_year text not null default 'Year 1' check (char_length(trim(academic_year)) between 1 and 40),
  advisor_name text,
  bio text not null default '' check (char_length(bio) <= 500),
  role text not null default 'student'
    check (role in ('student', 'club_lead', 'admin')),
  status text not null default 'active'
    check (status in ('active', 'pending', 'suspended')),
  preferences jsonb not null default jsonb_build_object(
    'email_digest', true,
    'event_reminders', true,
    'public_profile', false
  ) check (
    jsonb_typeof(preferences) = 'object'
    and (
      not (preferences ? 'public_profile')
      or jsonb_typeof(preferences->'public_profile') = 'boolean'
    )
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles (role);
create index if not exists idx_profiles_status on public.profiles (status);
create index if not exists idx_profiles_department on public.profiles (department);

-- ============================================================================
-- 1B. PUBLIC PROFILES MIRROR (Non-PII display directory, synced by trigger)
-- ============================================================================
-- Exposes ONLY approved display fields (never email, student_id, advisor_name,
-- or raw preferences) to active authenticated peers.
create table if not exists public.public_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  full_name text not null,
  avatar_initials text not null default '',
  avatar_url text check (avatar_url is null or avatar_url !~* '^\s*(javascript|data|vbscript):'),
  department text not null default 'General',
  academic_year text not null default 'Year 1',
  bio text not null default '',
  role text not null default 'student'
    check (role in ('student', 'club_lead', 'admin')),
  is_public boolean not null default false,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists idx_public_profiles_directory
  on public.public_profiles (is_active, is_public, department);

-- ============================================================================
-- 1C. ONE-TIME ADMIN BOOTSTRAP LOCK (Private; zero API access)
-- ============================================================================
create table if not exists public.admin_bootstrap_state (
  singleton boolean primary key default true check (singleton),
  bootstrapped boolean not null default false,
  bootstrapped_user_id uuid references auth.users(id) on delete set null,
  bootstrapped_at timestamptz
);

insert into public.admin_bootstrap_state (singleton, bootstrapped)
values (true, false)
on conflict (singleton) do nothing;

-- ============================================================================
-- 2. ANNOUNCEMENTS (Official campus circulars & notices)
-- ============================================================================
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 200),
  summary text not null check (char_length(trim(summary)) > 0),
  content text not null default '',
  department text not null check (char_length(trim(department)) > 0),
  category text not null default 'Academic'
    check (category in ('Academic', 'Exams', 'Campus Ops', 'Clubs', 'General')),
  is_pinned boolean not null default false,
  published_at timestamptz not null default now(),
  expires_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_announcements_feed
  on public.announcements (is_pinned desc, published_at desc);
create index if not exists idx_announcements_category
  on public.announcements (category);
create index if not exists idx_announcements_department
  on public.announcements (department);

-- ============================================================================
-- 3. POSTS (Campus feed & moderation workflow)
-- ============================================================================
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 200),
  content text not null check (char_length(trim(content)) > 0),
  category text not null default 'General'
    check (category in ('Tech & Projects', 'Clubs', 'Academics', 'Lost & Found', 'General')),
  status text not null default 'published'
    check (status in ('published', 'flagged', 'removed')),
  flag_reason text,
  likes_count integer not null default 0 check (likes_count >= 0),
  comments_count integer not null default 0 check (comments_count >= 0),
  moderated_by uuid references public.profiles(id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_posts_created_at on public.posts (created_at desc);
create index if not exists idx_posts_category_created on public.posts (category, created_at desc);
create index if not exists idx_posts_likes_count on public.posts (likes_count desc);
create index if not exists idx_posts_status on public.posts (status);
create index if not exists idx_posts_author on public.posts (author_id);

-- ============================================================================
-- 4. COMMENTS & LIKES (Campus feed engagement)
-- ============================================================================
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(trim(content)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_comments_post_created
  on public.comments (post_id, created_at asc);
create index if not exists idx_comments_author
  on public.comments (author_id);

create table if not exists public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create index if not exists idx_likes_user on public.likes (user_id);

-- ============================================================================
-- 5. EVENTS & EVENT REGISTRATIONS
-- ============================================================================
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 200),
  organizer text not null check (char_length(trim(organizer)) > 0),
  category text not null default 'General'
    check (category in ('Tech', 'Design', 'Engineering', 'Workshop', 'Cultural', 'Sports', 'General')),
  description text not null default '',
  event_date date not null,
  start_time time not null,
  end_time time not null,
  venue text not null check (char_length(trim(venue)) > 0),
  capacity integer not null check (capacity > 0),
  seats_taken integer not null default 0
    check (seats_taken >= 0 and seats_taken <= capacity),
  status text not null default 'pending_review'
    check (status in ('approved', 'pending_review', 'cancelled')),
  created_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_valid_time_range check (end_time > start_time)
);

create index if not exists idx_events_date_time on public.events (event_date asc, start_time asc);
create index if not exists idx_events_status on public.events (status);
create index if not exists idx_events_category on public.events (category);
create index if not exists idx_events_created_by on public.events (created_by);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  -- Capacity-consuming statuses: ('registered', 'attended')
  -- Non-consuming status: ('cancelled')
  status text not null default 'registered'
    check (status in ('registered', 'cancelled', 'attended')),
  registered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint event_registrations_unique_user unique (event_id, user_id)
);

create index if not exists idx_event_registrations_user
  on public.event_registrations (user_id);
create index if not exists idx_event_registrations_event
  on public.event_registrations (event_id);
create index if not exists idx_event_registrations_event_consuming
  on public.event_registrations (event_id)
  where status in ('registered', 'attended');

-- ============================================================================
-- 6. GROUPS, MEMBERS, JOIN REQUESTS & MESSAGES (Consolidated Campus Groups)
-- ============================================================================
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 3 and 80),
  description text not null default '' check (char_length(description) <= 1000),
  category text not null
    check (category in ('Study Pods', 'Projects', 'Clubs', 'Research', 'Campus Life')),
  visibility text not null default 'public'
    check (visibility in ('public', 'private')),
  image_url text check (image_url is null or image_url !~* '^\s*(javascript|data|vbscript):'),
  cover_gradient text,
  created_by uuid references public.profiles(id) on delete set null,
  last_activity_at timestamptz not null default now(),
  last_message_preview text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_groups_category on public.groups (category);
create index if not exists idx_groups_visibility on public.groups (visibility);
create index if not exists idx_groups_last_activity on public.groups (last_activity_at desc);

create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'member'
    check (role in ('admin', 'member')),
  last_read_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index if not exists idx_group_members_user on public.group_members (user_id);
create index if not exists idx_group_members_group_role on public.group_members (group_id, role);

create table if not exists public.group_join_requests (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  note text not null default '' check (char_length(note) <= 300),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint group_join_requests_unique_user unique (group_id, user_id)
);

create index if not exists idx_group_join_requests_group_status
  on public.group_join_requests (group_id, status);
create index if not exists idx_group_join_requests_user
  on public.group_join_requests (user_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null default '' check (char_length(content) <= 4000),
  attachment_url text check (attachment_url is null or attachment_url !~* '^\s*(javascript|data|vbscript):'),
  attachment_type text check (attachment_type in ('image', 'file')),
  attachment_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint messages_content_or_attachment check (
    char_length(trim(content)) > 0 or attachment_url is not null
  )
);

create index if not exists idx_messages_group_created
  on public.messages (group_id, created_at asc);
create index if not exists idx_messages_sender
  on public.messages (sender_id);

-- ============================================================================
-- 7. NOTIFICATIONS (User-specific private alerts)
-- ============================================================================
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  body text not null default '',
  category text not null default 'General'
    check (category in (
      'Announcement', 'Event', 'Campus Feed', 'Academic',
      'Group', 'Moderation', 'Resources', 'General'
    )),
  target_url text check (target_url is null or target_url !~* '^\s*(javascript|data|vbscript):'),
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user_unread
  on public.notifications (user_id, is_read, created_at desc);

-- ============================================================================
-- 8. RESOURCES (Study materials & admin verification)
-- ============================================================================
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 3 and 200),
  description text not null default '',
  department text not null check (char_length(trim(department)) > 0),
  semester text not null check (char_length(trim(semester)) > 0),
  resource_type text not null
    check (resource_type in ('PDF Notes', 'Cheat Sheet', 'Past Papers', 'Lab Manual', 'Slides', 'Other')),
  author_name text not null check (char_length(trim(author_name)) > 0),
  uploaded_by uuid references public.profiles(id) on delete set null,
  file_url text check (file_url is null or file_url !~* '^\s*(javascript|data|vbscript):'),
  file_name text,
  file_size_bytes bigint check (file_size_bytes is null or file_size_bytes >= 0),
  status text not null default 'pending'
    check (status in ('verified', 'pending', 'rejected')),
  verified_by uuid references public.profiles(id) on delete set null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_resources_dept_sem
  on public.resources (department, semester);
create index if not exists idx_resources_status
  on public.resources (status);
create index if not exists idx_resources_type
  on public.resources (resource_type);
create index if not exists idx_resources_uploader
  on public.resources (uploaded_by);

-- ============================================================================
-- 9. ACTIVITY LOGS (Immutable admin audit trail)
-- ============================================================================
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null check (char_length(trim(action)) > 0),
  entity_type text not null check (char_length(trim(entity_type)) > 0),
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_created
  on public.activity_logs (created_at desc);
create index if not exists idx_activity_logs_actor
  on public.activity_logs (actor_id, created_at desc);
create index if not exists idx_activity_logs_entity
  on public.activity_logs (entity_type, entity_id);

-- ============================================================================
-- 10. NON-RECURSIVE SECURITY DEFINER AUTHORIZATION HELPERS
-- ============================================================================
-- Every helper checks `status = 'active'` so suspended/pending accounts are
-- immediately denied protected access at the RLS boundary.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and p.status = 'active'
  );
$$;

create or replace function public.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.status = 'active'
  );
$$;

create or replace function public.is_club_lead_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role in ('club_lead', 'admin')
      and p.status = 'active'
  );
$$;

create or replace function public.is_group_member(target_group uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when target_group is null or auth.uid() is null then false
    else exists (
      select 1
      from public.group_members gm
      join public.profiles p on p.id = gm.user_id
      where gm.group_id = target_group
        and gm.user_id = auth.uid()
        and p.status = 'active'
    )
  end;
$$;

create or replace function public.is_group_admin(target_group uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when target_group is null or auth.uid() is null then false
    else exists (
      select 1
      from public.group_members gm
      join public.profiles p on p.id = gm.user_id
      where gm.group_id = target_group
        and gm.user_id = auth.uid()
        and gm.role = 'admin'
        and p.status = 'active'
    )
  end;
$$;

create or replace function public.is_public_group(target_group uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when target_group is null then false
    else exists (
      select 1
      from public.groups g
      where g.id = target_group
        and g.visibility = 'public'
    )
  end;
$$;

create or replace function public.is_target_user_active(target_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when target_user is null then false
    else exists (
      select 1
      from public.profiles p
      where p.id = target_user
        and p.status = 'active'
    )
  end;
$$;

create or replace function public.can_view_public_profile(target_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when target_user is null or auth.uid() is null then false
    when public.is_admin() or target_user = auth.uid() then true
    when not public.is_active_user() then false
    else exists (
      select 1
      from public.public_profiles pp
      where pp.id = target_user
        and pp.is_active = true
        and (
          pp.is_public = true
          or exists (
            select 1
            from public.group_members gm1
            join public.group_members gm2 on gm1.group_id = gm2.group_id
            where gm1.user_id = auth.uid()
              and gm2.user_id = pp.id
          )
          or exists (
            select 1
            from public.posts p
            where p.author_id = pp.id
              and p.status <> 'removed'
          )
          or exists (
            select 1
            from public.comments c
            join public.posts p on p.id = c.post_id
            where c.author_id = pp.id
              and p.status <> 'removed'
          )
        )
    )
  end;
$$;

-- Remove obsolete creator-reentry helper if migrating from an older draft
drop function if exists public.is_group_creator(uuid);

revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_active_user() from public, anon;
revoke all on function public.is_club_lead_or_admin() from public, anon;
revoke all on function public.is_group_member(uuid) from public, anon;
revoke all on function public.is_group_admin(uuid) from public, anon;
revoke all on function public.is_public_group(uuid) from public, anon;
revoke all on function public.is_target_user_active(uuid) from public, anon;
revoke all on function public.can_view_public_profile(uuid) from public, anon;

grant execute on function public.is_admin() to authenticated, service_role;
grant execute on function public.is_active_user() to authenticated, service_role;
grant execute on function public.is_club_lead_or_admin() to authenticated, service_role;
grant execute on function public.is_group_member(uuid) to authenticated, service_role;
grant execute on function public.is_group_admin(uuid) to authenticated, service_role;
grant execute on function public.is_public_group(uuid) to authenticated, service_role;
grant execute on function public.is_target_user_active(uuid) to authenticated, service_role;
grant execute on function public.can_view_public_profile(uuid) to authenticated, service_role;

-- ============================================================================
-- 11. PUBLIC PROFILE DIRECTORY VIEW (SECURITY INVOKER)
-- ============================================================================
-- Uses security_invoker = true so RLS on public.public_profiles is always
-- enforced for the calling user (never bypasses RLS).
create or replace view public.public_profile_directory
  with (security_invoker = true) as
select
  id,
  full_name,
  avatar_initials,
  avatar_url,
  department,
  academic_year,
  bio,
  role
from public.public_profiles
where is_active = true
  and is_public = true;

-- ============================================================================
-- 12. TRUSTED INTERNAL SYNCHRONIZATION & AUTH TRIGGERS (SECURITY DEFINER)
-- ============================================================================
-- NOTE ON PRIVILEGE SEPARATION:
-- These internal triggers run as SECURITY DEFINER (owned by `postgres`).
-- Guard triggers in Section 13 run as SECURITY INVOKER so `current_user` is
-- `authenticated` / `anon` for direct API calls and `postgres` when triggered
-- internally by these trusted SECURITY DEFINER functions.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Hardened auth signup trigger:
-- ALWAYS assigns role = 'student' regardless of client signup metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
  initials text;
begin
  raw_name := coalesce(
    nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
    nullif(trim(new.raw_user_meta_data->>'name'), ''),
    nullif(trim(split_part(coalesce(new.email, ''), '@', 1)), ''),
    'Campus Student'
  );
  raw_name := coalesce(nullif(trim(left(raw_name, 120)), ''), 'Campus Student');

  initials := upper(
    left(split_part(raw_name, ' ', 1), 1) ||
    coalesce(nullif(left(split_part(raw_name, ' ', 2), 1), ''), '')
  );

  insert into public.profiles (
    id,
    full_name,
    email,
    avatar_initials,
    department,
    academic_year,
    role,
    status
  )
  values (
    new.id,
    raw_name,
    new.email,
    coalesce(nullif(initials, ''), 'CC'),
    coalesce(nullif(left(trim(new.raw_user_meta_data->>'department'), 80), ''), 'General'),
    coalesce(nullif(left(trim(new.raw_user_meta_data->>'academic_year'), 40), ''), 'Year 1'),
    'student',
    'active'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Synchronize profile email automatically when auth.users.email changes
create or replace function public.handle_auth_user_email_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles
    set email = new.email
    where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute function public.handle_auth_user_email_sync();

-- Mirror non-PII profile fields into public.public_profiles
create or replace function public.sync_public_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  opt_in_public boolean;
begin
  if tg_op = 'DELETE' then
    delete from public.public_profiles where id = old.id;
    return old;
  end if;

  opt_in_public := case
    when jsonb_typeof(new.preferences->'public_profile') = 'boolean'
      then (new.preferences->>'public_profile')::boolean
    else false
  end;

  insert into public.public_profiles (
    id,
    full_name,
    avatar_initials,
    avatar_url,
    department,
    academic_year,
    bio,
    role,
    is_public,
    is_active,
    updated_at
  )
  values (
    new.id,
    new.full_name,
    new.avatar_initials,
    new.avatar_url,
    new.department,
    new.academic_year,
    new.bio,
    new.role,
    opt_in_public,
    (new.status = 'active'),
    now()
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    avatar_initials = excluded.avatar_initials,
    avatar_url = excluded.avatar_url,
    department = excluded.department,
    academic_year = excluded.academic_year,
    bio = excluded.bio,
    role = excluded.role,
    is_public = excluded.is_public,
    is_active = excluded.is_active,
    updated_at = excluded.updated_at;

  return new;
end;
$$;

drop trigger if exists trg_sync_public_profile on public.profiles;
create trigger trg_sync_public_profile
  after insert or update or delete on public.profiles
  for each row execute function public.sync_public_profile();

-- Atomic post engagement counters
create or replace function public.sync_post_likes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts
    set likes_count = likes_count + 1
    where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts
    set likes_count = greatest(0, likes_count - 1)
    where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_sync_post_likes_count on public.likes;
create trigger trg_sync_post_likes_count
  after insert or delete on public.likes
  for each row execute function public.sync_post_likes_count();

create or replace function public.sync_post_comments_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts
    set comments_count = comments_count + 1
    where id = new.post_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.posts
    set comments_count = greatest(0, comments_count - 1)
    where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_sync_post_comments_count on public.comments;
create trigger trg_sync_post_comments_count
  after insert or delete on public.comments
  for each row execute function public.sync_post_comments_count();

-- Concurrency-safe event capacity & seat synchronization
-- Consuming statuses: 'registered', 'attended'
-- Non-consuming status: 'cancelled'
create or replace function public.sync_event_seats_taken()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ev_capacity integer;
  ev_taken integer;
  ev_status text;
  was_consuming boolean;
  now_consuming boolean;
begin
  if tg_op = 'INSERT' then
    now_consuming := new.status in ('registered', 'attended');
    if now_consuming then
      select capacity, seats_taken, status
      into ev_capacity, ev_taken, ev_status
      from public.events
      where id = new.event_id
      for update;

      if not found then
        raise exception 'Event not found';
      end if;
      if ev_status <> 'approved' then
        raise exception 'Cannot register for unapproved or cancelled event';
      end if;
      if ev_taken >= ev_capacity then
        raise exception 'Event capacity reached';
      end if;

      update public.events
      set seats_taken = seats_taken + 1
      where id = new.event_id;
    end if;
    return new;

  elsif tg_op = 'DELETE' then
    was_consuming := old.status in ('registered', 'attended');
    if was_consuming then
      perform 1 from public.events where id = old.event_id for update;
      update public.events
      set seats_taken = greatest(0, seats_taken - 1)
      where id = old.event_id;
    end if;
    return old;

  elsif tg_op = 'UPDATE' then
    was_consuming := old.status in ('registered', 'attended');
    now_consuming := new.status in ('registered', 'attended');

    if not was_consuming and now_consuming then
      select capacity, seats_taken, status
      into ev_capacity, ev_taken, ev_status
      from public.events
      where id = new.event_id
      for update;

      if not found then
        raise exception 'Event not found';
      end if;
      if ev_status <> 'approved' then
        raise exception 'Cannot reactivate registration for unapproved or cancelled event';
      end if;
      if ev_taken >= ev_capacity then
        raise exception 'Event capacity reached';
      end if;

      update public.events
      set seats_taken = seats_taken + 1
      where id = new.event_id;

    elsif was_consuming and not now_consuming then
      perform 1 from public.events where id = new.event_id for update;
      update public.events
      set seats_taken = greatest(0, seats_taken - 1)
      where id = new.event_id;
    end if;

    return new;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_sync_event_seats_taken on public.event_registrations;
create trigger trg_sync_event_seats_taken
  after insert or update or delete on public.event_registrations
  for each row execute function public.sync_event_seats_taken();

-- Automatically assign group creator as admin member on direct group insert
create or replace function public.handle_new_group_creator()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.created_by is not null then
    insert into public.group_members (group_id, user_id, role)
    values (new.id, new.created_by, 'admin')
    on conflict (group_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_handle_new_group_creator on public.groups;
create trigger trg_handle_new_group_creator
  after insert on public.groups
  for each row execute function public.handle_new_group_creator();

-- Keep groups.last_activity_at and last_message_preview synchronized
create or replace function public.sync_group_last_activity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  sender_name text;
  preview_body text;
begin
  select full_name into sender_name
  from public.profiles
  where id = new.sender_id;

  preview_body := coalesce(
    nullif(trim(new.content), ''),
    case
      when new.attachment_name is not null then '[Attachment: ' || new.attachment_name || ']'
      else '[Attachment]'
    end
  );

  update public.groups
  set
    last_activity_at = new.created_at,
    last_message_preview = left(coalesce(sender_name, 'Member') || ': ' || preview_body, 140)
  where id = new.group_id;

  return new;
end;
$$;

drop trigger if exists trg_sync_group_last_activity on public.messages;
create trigger trg_sync_group_last_activity
  after insert on public.messages
  for each row execute function public.sync_group_last_activity();

-- ============================================================================
-- 13. COLUMN & INTEGRITY GUARD TRIGGERS (SECURITY INVOKER!)
-- ============================================================================
-- CRITICAL: Guard triggers run as SECURITY INVOKER so `current_user` reflects
-- the true caller ('anon'/'authenticated' for client API calls, vs 'postgres'
-- for trusted internal SECURITY DEFINER triggers/functions).

create or replace function public.guard_profile_sensitive_columns()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  other_active_admin_exists boolean;
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id then
      raise exception 'Profile ID cannot be modified';
    end if;
    if new.created_at is distinct from old.created_at then
      raise exception 'Profile creation timestamp cannot be modified';
    end if;
    if new.email is distinct from old.email then
      raise exception 'Profile email is managed via authentication account only';
    end if;

    if public.is_admin() then
      if old.id = auth.uid()
         and new.status is distinct from old.status
         and new.status <> 'active' then
        raise exception 'Administrators cannot suspend or deactivate their own account';
      end if;

      if old.role = 'admin'
         and old.status = 'active'
         and (new.role is distinct from 'admin' or new.status is distinct from 'active') then
        select exists (
          select 1 from public.profiles p
          where p.role = 'admin'
            and p.status = 'active'
            and p.id <> old.id
        ) into other_active_admin_exists;

        if not other_active_admin_exists then
          raise exception 'Cannot demote or deactivate the last active platform administrator';
        end if;
      end if;
    else
      if old.status = 'suspended' then
        raise exception 'Suspended accounts cannot modify profile data';
      end if;
      if new.role is distinct from old.role then
        raise exception 'Only administrators can modify user roles';
      end if;
      if new.status is distinct from old.status then
        raise exception 'Only administrators can modify account status';
      end if;
      if new.student_id is distinct from old.student_id then
        raise exception 'Only administrators can assign or modify student IDs';
      end if;
      if new.advisor_name is distinct from old.advisor_name then
        raise exception 'Only administrators can modify advisor assignments';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_post_insert()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.likes_count <> 0 or new.comments_count <> 0 then
      raise exception 'Initial post engagement counters must be zero';
    end if;
    if not public.is_admin() then
      if new.author_id <> auth.uid() then
        raise exception 'Cannot create posts on behalf of another user';
      end if;
      if new.status <> 'published'
         or new.flag_reason is not null
         or new.moderated_by is not null
         or new.moderated_at is not null then
        raise exception 'Moderation metadata cannot be set on post creation';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_post_moderation_columns()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.author_id is distinct from old.author_id
       or new.created_at is distinct from old.created_at then
      raise exception 'Immutable post ownership fields cannot be changed';
    end if;
    if new.likes_count is distinct from old.likes_count
       or new.comments_count is distinct from old.comments_count then
      raise exception 'Engagement counts are managed automatically';
    end if;

    if not public.is_admin() then
      if new.status is distinct from old.status
         or new.flag_reason is distinct from old.flag_reason
         or new.moderated_by is distinct from old.moderated_by
         or new.moderated_at is distinct from old.moderated_at then
        raise exception 'Only administrators can moderate post status';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_comment_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.post_id is distinct from old.post_id
       or new.author_id is distinct from old.author_id
       or new.created_at is distinct from old.created_at then
      raise exception 'Comment ownership and post linkage cannot be modified';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_event_insert()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.seats_taken <> 0 then
      raise exception 'Initial event seats_taken must be zero';
    end if;
    if not public.is_admin() then
      if new.created_by <> auth.uid() then
        raise exception 'Cannot create events on behalf of another user';
      end if;
      if new.status <> 'pending_review'
         or new.approved_by is not null
         or new.approved_at is not null then
        raise exception 'Only administrators can approve events on creation';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_event_sensitive_columns()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Immutable event creator metadata cannot be changed';
    end if;
    if new.seats_taken is distinct from old.seats_taken then
      raise exception 'Event seat counts are managed automatically';
    end if;

    if not public.is_admin() then
      if new.status is distinct from old.status
         or new.approved_by is distinct from old.approved_by
         or new.approved_at is distinct from old.approved_at then
        raise exception 'Only administrators can approve or change event status';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_event_registration_insert()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    if new.user_id <> auth.uid() then
      raise exception 'Cannot register another user for an event';
    end if;
    if new.status <> 'registered' then
      raise exception 'New registrations must start with status registered';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_event_registration_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.event_id is distinct from old.event_id
       or new.user_id is distinct from old.user_id
       or new.registered_at is distinct from old.registered_at then
      raise exception 'Registration event_id and user_id cannot be reassigned';
    end if;

    if not public.is_admin() then
      if new.status = 'attended'
         and old.status is distinct from new.status
         and not exists (
           select 1 from public.events e
           where e.id = old.event_id and e.created_by = auth.uid()
         ) then
        raise exception 'Only organizers or administrators can mark attendance';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_group_insert()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.last_message_preview := '';
    new.last_activity_at := now();
    if not public.is_admin() and new.created_by <> auth.uid() then
      raise exception 'Cannot create groups on behalf of another user';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_group_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at
       or new.last_activity_at is distinct from old.last_activity_at
       or new.last_message_preview is distinct from old.last_message_preview then
      raise exception 'Group ownership and activity metadata cannot be modified directly';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_group_member_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  other_admin_exists boolean;
begin
  if current_user in ('anon', 'authenticated') then
    if new.group_id is distinct from old.group_id
       or new.user_id is distinct from old.user_id
       or new.joined_at is distinct from old.joined_at then
      raise exception 'Group membership keys cannot be reassigned';
    end if;

    if new.role is distinct from old.role then
      if not public.is_group_admin(old.group_id) and not public.is_admin() then
        raise exception 'Only group administrators can change member roles';
      end if;

      if old.role = 'admin' and new.role = 'member' and not public.is_admin() then
        select exists (
          select 1 from public.group_members gm
          where gm.group_id = old.group_id
            and gm.role = 'admin'
            and gm.user_id <> old.user_id
            and public.is_target_user_active(gm.user_id)
        ) into other_admin_exists;

        if not other_admin_exists then
          raise exception 'Cannot demote the last remaining group administrator';
        end if;
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_group_member_delete()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  other_admin_exists boolean;
  other_member_exists boolean;
begin
  if current_user in ('anon', 'authenticated')
     and old.role = 'admin'
     and not public.is_admin()
     and exists (select 1 from public.groups g where g.id = old.group_id) then
    select exists (
      select 1 from public.group_members gm
      where gm.group_id = old.group_id
        and gm.role = 'admin'
        and gm.user_id <> old.user_id
        and public.is_target_user_active(gm.user_id)
    ) into other_admin_exists;

    select exists (
      select 1 from public.group_members gm
      where gm.group_id = old.group_id
        and gm.user_id <> old.user_id
    ) into other_member_exists;

    if other_member_exists and not other_admin_exists then
      raise exception 'Promote another member to group admin before leaving or removing the last admin';
    end if;
  end if;
  return old;
end;
$$;

create or replace function public.guard_group_join_request_insert()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    if new.user_id <> auth.uid() then
      raise exception 'Cannot submit a group join request on behalf of another user';
    end if;
    if new.status <> 'pending'
       or new.reviewed_by is not null
       or new.reviewed_at is not null then
      raise exception 'Join requests must start pending without reviewer metadata';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_group_join_request_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.group_id is distinct from old.group_id
       or new.user_id is distinct from old.user_id
       or new.note is distinct from old.note
       or new.created_at is distinct from old.created_at then
      raise exception 'Join request identity fields and note cannot be modified';
    end if;

    if not public.is_group_admin(old.group_id) and not public.is_admin() then
      raise exception 'Only group administrators can review join requests';
    end if;

    if not public.is_admin() then
      if old.status <> 'pending' then
        raise exception 'Join request has already been reviewed';
      end if;
      if new.status not in ('approved', 'rejected') then
        raise exception 'Reviewed join request status must be approved or rejected';
      end if;
      if new.reviewed_by is distinct from auth.uid() then
        raise exception 'Reviewer ID must match the authenticated administrator';
      end if;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_message_insert()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') and new.sender_id <> auth.uid() then
    raise exception 'Cannot send messages impersonating another sender';
  end if;
  return new;
end;
$$;

create or replace function public.guard_message_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.group_id is distinct from old.group_id
       or new.sender_id is distinct from old.sender_id
       or new.created_at is distinct from old.created_at then
      raise exception 'Message group_id and sender_id cannot be modified';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_notification_update()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    if new.id is distinct from old.id
       or new.user_id is distinct from old.user_id
       or new.title is distinct from old.title
       or new.body is distinct from old.body
       or new.category is distinct from old.category
       or new.target_url is distinct from old.target_url
       or new.created_at is distinct from old.created_at then
      raise exception 'Users can only update notification read status';
    end if;

    new.read_at := case
      when new.is_read then coalesce(old.read_at, now())
      else null
    end;
  end if;
  return new;
end;
$$;

create or replace function public.guard_resource_insert()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') and not public.is_admin() then
    if new.uploaded_by <> auth.uid() then
      raise exception 'Cannot upload resources on behalf of another user';
    end if;
    if new.status <> 'pending'
       or new.verified_by is not null
       or new.verified_at is not null then
      raise exception 'Only administrators can set resource verification metadata';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_resource_verification()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if new.id is distinct from old.id
       or new.uploaded_by is distinct from old.uploaded_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Resource ownership metadata cannot be changed';
    end if;

    if not public.is_admin() then
      if new.status is distinct from old.status
         or new.verified_by is distinct from old.verified_by
         or new.verified_at is distinct from old.verified_at then
        raise exception 'Only administrators can verify or change resource approval status';
      end if;
    end if;
  end if;
  return new;
end;
$$;

-- Attach updated_at and guard triggers
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();

drop trigger if exists trg_guard_profile_sensitive_columns on public.profiles;
create trigger trg_guard_profile_sensitive_columns before update on public.profiles for each row execute function public.guard_profile_sensitive_columns();

drop trigger if exists trg_announcements_updated_at on public.announcements;
create trigger trg_announcements_updated_at before update on public.announcements for each row execute function public.set_updated_at();

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at before update on public.posts for each row execute function public.set_updated_at();

drop trigger if exists trg_guard_post_insert on public.posts;
create trigger trg_guard_post_insert before insert on public.posts for each row execute function public.guard_post_insert();

drop trigger if exists trg_guard_post_moderation_columns on public.posts;
create trigger trg_guard_post_moderation_columns before update on public.posts for each row execute function public.guard_post_moderation_columns();

drop trigger if exists trg_comments_updated_at on public.comments;
create trigger trg_comments_updated_at before update on public.comments for each row execute function public.set_updated_at();

drop trigger if exists trg_guard_comment_update on public.comments;
create trigger trg_guard_comment_update before update on public.comments for each row execute function public.guard_comment_update();

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at before update on public.events for each row execute function public.set_updated_at();

drop trigger if exists trg_guard_event_insert on public.events;
create trigger trg_guard_event_insert before insert on public.events for each row execute function public.guard_event_insert();

drop trigger if exists trg_guard_event_sensitive_columns on public.events;
create trigger trg_guard_event_sensitive_columns before update on public.events for each row execute function public.guard_event_sensitive_columns();

drop trigger if exists trg_event_registrations_updated_at on public.event_registrations;
create trigger trg_event_registrations_updated_at before update on public.event_registrations for each row execute function public.set_updated_at();

drop trigger if exists trg_guard_event_registration_insert on public.event_registrations;
create trigger trg_guard_event_registration_insert before insert on public.event_registrations for each row execute function public.guard_event_registration_insert();

drop trigger if exists trg_guard_event_registration_update on public.event_registrations;
create trigger trg_guard_event_registration_update before update on public.event_registrations for each row execute function public.guard_event_registration_update();

drop trigger if exists trg_groups_updated_at on public.groups;
create trigger trg_groups_updated_at before update on public.groups for each row execute function public.set_updated_at();

drop trigger if exists trg_guard_group_insert on public.groups;
create trigger trg_guard_group_insert before insert on public.groups for each row execute function public.guard_group_insert();

drop trigger if exists trg_guard_group_update on public.groups;
create trigger trg_guard_group_update before update on public.groups for each row execute function public.guard_group_update();

drop trigger if exists trg_guard_group_member_update on public.group_members;
create trigger trg_guard_group_member_update before update on public.group_members for each row execute function public.guard_group_member_update();

drop trigger if exists trg_guard_group_member_delete on public.group_members;
create trigger trg_guard_group_member_delete before delete on public.group_members for each row execute function public.guard_group_member_delete();

drop trigger if exists trg_group_join_requests_updated_at on public.group_join_requests;
create trigger trg_group_join_requests_updated_at before update on public.group_join_requests for each row execute function public.set_updated_at();

drop trigger if exists trg_guard_group_join_request_insert on public.group_join_requests;
create trigger trg_guard_group_join_request_insert before insert on public.group_join_requests for each row execute function public.guard_group_join_request_insert();

drop trigger if exists trg_guard_group_join_request_update on public.group_join_requests;
create trigger trg_guard_group_join_request_update before update on public.group_join_requests for each row execute function public.guard_group_join_request_update();

drop trigger if exists trg_messages_updated_at on public.messages;
create trigger trg_messages_updated_at before update on public.messages for each row execute function public.set_updated_at();

drop trigger if exists trg_guard_message_insert on public.messages;
create trigger trg_guard_message_insert before insert on public.messages for each row execute function public.guard_message_insert();

drop trigger if exists trg_guard_message_update on public.messages;
create trigger trg_guard_message_update before update on public.messages for each row execute function public.guard_message_update();

drop trigger if exists trg_guard_notification_update on public.notifications;
create trigger trg_guard_notification_update before update on public.notifications for each row execute function public.guard_notification_update();

drop trigger if exists trg_resources_updated_at on public.resources;
create trigger trg_resources_updated_at before update on public.resources for each row execute function public.set_updated_at();

drop trigger if exists trg_guard_resource_insert on public.resources;
create trigger trg_guard_resource_insert before insert on public.resources for each row execute function public.guard_resource_insert();

drop trigger if exists trg_guard_resource_verification on public.resources;
create trigger trg_guard_resource_verification before update on public.resources for each row execute function public.guard_resource_verification();

-- ============================================================================
-- 14. PRIVILEGED WORKFLOW & ADMIN BOOTSTRAP RPCs
-- ============================================================================

-- One-time initial administrator bootstrap (SQL Editor / service_role ONLY).
-- Requires an existing, email-confirmed user in auth.users.
create or replace function public.bootstrap_initial_admin(target_email text)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  state_rec public.admin_bootstrap_state%rowtype;
  target_uid uuid;
  confirmed_at timestamptz;
begin
  if target_email is null or char_length(trim(target_email)) = 0 then
    raise exception 'Target email is required';
  end if;

  select * into state_rec
  from public.admin_bootstrap_state
  where singleton = true
  for update;

  if not found or state_rec.bootstrapped then
    raise exception 'Initial administrator bootstrap has already been completed';
  end if;

  if exists (select 1 from public.profiles where role = 'admin') then
    raise exception 'An administrator account already exists';
  end if;

  select id, email_confirmed_at
  into target_uid, confirmed_at
  from auth.users
  where lower(email) = lower(trim(target_email))
  limit 1;

  if target_uid is null then
    raise exception 'No auth.users account found for %', target_email;
  end if;

  if confirmed_at is null then
    raise exception 'Target user % must verify email before admin bootstrap', target_email;
  end if;

  update public.profiles
  set role = 'admin', status = 'active'
  where id = target_uid;

  if not found then
    raise exception 'Profile missing for target user %', target_uid;
  end if;

  update public.admin_bootstrap_state
  set
    bootstrapped = true,
    bootstrapped_user_id = target_uid,
    bootstrapped_at = now()
  where singleton = true;

  insert into public.activity_logs (actor_id, action, entity_type, entity_id, details)
  values (
    target_uid,
    'bootstrap_initial_admin',
    'profile',
    target_uid,
    jsonb_build_object('email', lower(trim(target_email)))
  );

  return target_uid;
end;
$$;

revoke all on function public.bootstrap_initial_admin(text) from public, anon, authenticated;
grant execute on function public.bootstrap_initial_admin(text) to service_role;

-- Trusted administrator role assignment RPC (audited)
create or replace function public.admin_set_user_role(target_user_id uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  old_role text;
  other_admin_count integer;
begin
  if not public.is_admin() then
    raise exception 'Only active administrators can change user roles';
  end if;
  if new_role not in ('student', 'club_lead', 'admin') then
    raise exception 'Invalid role: %', new_role;
  end if;

  select role into old_role
  from public.profiles
  where id = target_user_id
  for update;

  if not found then
    raise exception 'Target profile not found';
  end if;

  if old_role = 'admin' and new_role <> 'admin' then
    select count(*) into other_admin_count
    from public.profiles
    where role = 'admin' and status = 'active' and id <> target_user_id;

    if other_admin_count = 0 then
      raise exception 'Cannot demote the last active platform administrator';
    end if;
  end if;

  update public.profiles
  set role = new_role
  where id = target_user_id;

  insert into public.activity_logs (actor_id, action, entity_type, entity_id, details)
  values (
    auth.uid(),
    'admin_set_user_role',
    'profile',
    target_user_id,
    jsonb_build_object('old_role', old_role, 'new_role', new_role)
  );
end;
$$;

revoke all on function public.admin_set_user_role(uuid, text) from public, anon;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated, service_role;

-- Trusted administrator status management RPC (audited)
create or replace function public.admin_set_user_status(target_user_id uuid, new_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  old_status text;
begin
  if not public.is_admin() then
    raise exception 'Only active administrators can change account status';
  end if;
  if new_status not in ('active', 'pending', 'suspended') then
    raise exception 'Invalid status: %', new_status;
  end if;
  if target_user_id = auth.uid() and new_status <> 'active' then
    raise exception 'Administrators cannot suspend or deactivate their own account';
  end if;

  select status into old_status
  from public.profiles
  where id = target_user_id
  for update;

  if not found then
    raise exception 'Target profile not found';
  end if;

  update public.profiles
  set status = new_status
  where id = target_user_id;

  insert into public.activity_logs (actor_id, action, entity_type, entity_id, details)
  values (
    auth.uid(),
    'admin_set_user_status',
    'profile',
    target_user_id,
    jsonb_build_object('old_status', old_status, 'new_status', new_status)
  );
end;
$$;

revoke all on function public.admin_set_user_status(uuid, text) from public, anon;
grant execute on function public.admin_set_user_status(uuid, text) to authenticated, service_role;

-- Atomic Campus Group creation RPC (creates group + assigns creator as admin)
create or replace function public.create_group(
  p_name text,
  p_description text default '',
  p_category text default 'Study Pods',
  p_visibility text default 'public',
  p_image_url text default null,
  p_cover_gradient text default null
)
returns public.groups
language plpgsql
security definer
set search_path = public
as $$
declare
  created_group public.groups%rowtype;
begin
  if not public.is_active_user() then
    raise exception 'Only active users can create groups';
  end if;

  insert into public.groups (
    name,
    description,
    category,
    visibility,
    image_url,
    cover_gradient,
    created_by,
    last_message_preview,
    last_activity_at
  )
  values (
    p_name,
    coalesce(p_description, ''),
    p_category,
    coalesce(p_visibility, 'public'),
    p_image_url,
    p_cover_gradient,
    auth.uid(),
    '',
    now()
  )
  returning * into created_group;

  insert into public.group_members (group_id, user_id, role)
  values (created_group.id, auth.uid(), 'admin')
  on conflict (group_id, user_id) do nothing;

  return created_group;
end;
$$;

revoke all on function public.create_group(text, text, text, text, text, text) from public, anon;
grant execute on function public.create_group(text, text, text, text, text, text) to authenticated, service_role;

-- Private group join request approval RPC (group admin or platform admin)
create or replace function public.approve_group_join_request(p_request_id uuid, p_approve boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req_rec public.group_join_requests%rowtype;
begin
  select * into req_rec
  from public.group_join_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Join request not found';
  end if;

  if not public.is_group_admin(req_rec.group_id) and not public.is_admin() then
    raise exception 'Only group administrators can review join requests';
  end if;

  if p_approve is null then
    raise exception 'Approval decision (p_approve) is required';
  end if;

  if req_rec.status <> 'pending' then
    raise exception 'Join request has already been reviewed';
  end if;

  if p_approve then
    if not exists (
      select 1 from public.profiles p
      where p.id = req_rec.user_id and p.status = 'active'
    ) then
      raise exception 'Requester account is not active';
    end if;

    insert into public.group_members (group_id, user_id, role)
    values (req_rec.group_id, req_rec.user_id, 'member')
    on conflict (group_id, user_id) do nothing;
  end if;

  update public.group_join_requests
  set
    status = case when p_approve then 'approved' else 'rejected' end,
    reviewed_by = auth.uid(),
    reviewed_at = now()
  where id = p_request_id;
end;
$$;

revoke all on function public.approve_group_join_request(uuid, boolean) from public, anon;
grant execute on function public.approve_group_join_request(uuid, boolean) to authenticated, service_role;

-- Atomic concurrency-safe event registration RPC
create or replace function public.register_for_event(p_event_id uuid)
returns public.event_registrations
language plpgsql
security definer
set search_path = public
as $$
declare
  reg_rec public.event_registrations%rowtype;
begin
  if not public.is_active_user() then
    raise exception 'Only active users can register for events';
  end if;

  select * into reg_rec
  from public.event_registrations
  where event_id = p_event_id and user_id = auth.uid()
  for update;

  if found then
    if reg_rec.status in ('registered', 'attended') then
      return reg_rec;
    end if;

    update public.event_registrations
    set status = 'registered'
    where id = reg_rec.id
    returning * into reg_rec;

    return reg_rec;
  end if;

  insert into public.event_registrations (event_id, user_id, status)
  values (p_event_id, auth.uid(), 'registered')
  returning * into reg_rec;

  return reg_rec;
end;
$$;

revoke all on function public.register_for_event(uuid) from public, anon;
grant execute on function public.register_for_event(uuid) to authenticated, service_role;

-- ============================================================================
-- 15. LEAST-PRIVILEGE TABLE & VIEW GRANTS
-- ============================================================================
revoke all on schema public from public;
grant usage on schema public to postgres, anon, authenticated, service_role;

revoke all on all tables in schema public from public, anon, authenticated;

-- Authenticated users receive only required DML; RLS + triggers enforce row/column rules
grant select, update on public.profiles to authenticated;
grant insert, delete on public.profiles to authenticated;

grant select on public.public_profiles to authenticated;
revoke all on public.public_profile_directory from public, anon;
grant select on public.public_profile_directory to authenticated, service_role;

-- admin_bootstrap_state: zero privileges to anon or authenticated!
grant all on public.admin_bootstrap_state to service_role;

grant select, insert, update, delete on public.announcements to authenticated;
grant select, insert, update, delete on public.posts to authenticated;
grant select, insert, update, delete on public.comments to authenticated;
grant select, insert, delete on public.likes to authenticated;
grant select, insert, update, delete on public.events to authenticated;
grant select, insert, update, delete on public.event_registrations to authenticated;
grant select, insert, update, delete on public.groups to authenticated;
grant select, insert, update, delete on public.group_members to authenticated;
grant select, insert, update, delete on public.group_join_requests to authenticated;
grant select, insert, update, delete on public.messages to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
grant select, insert, update, delete on public.resources to authenticated;
grant select, insert on public.activity_logs to authenticated;

grant all on all tables in schema public to service_role;

-- ============================================================================
-- 16. ROW LEVEL SECURITY (RLS) ENABLEMENT & POLICIES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.public_profiles enable row level security;
alter table public.admin_bootstrap_state enable row level security;
alter table public.announcements enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_join_requests enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.resources enable row level security;
alter table public.activity_logs enable row level security;

-- 1. PROFILES (Owner + Admin only; zero cross-student PII leakage)
drop policy if exists "Profiles: active profiles visible to authenticated users; all to admins" on public.profiles;
drop policy if exists "Profiles: users read own profile; admins read all" on public.profiles;
create policy "Profiles: users read own profile; admins read all"
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "Profiles: only admins can insert directly (signups use trigger)" on public.profiles;
create policy "Profiles: only admins can insert directly (signups use trigger)"
  on public.profiles for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Profiles: users update own profile; admins update any profile" on public.profiles;
drop policy if exists "Profiles: non-suspended users update own profile; admins update any" on public.profiles;
create policy "Profiles: non-suspended users update own profile; admins update any"
  on public.profiles for update
  to authenticated
  using ((id = auth.uid() and status <> 'suspended') or public.is_admin())
  with check ((id = auth.uid() and status <> 'suspended') or public.is_admin());

drop policy if exists "Profiles: only admins can delete profiles" on public.profiles;
create policy "Profiles: only admins can delete profiles"
  on public.profiles for delete
  to authenticated
  using (public.is_admin());

-- 1B. PUBLIC PROFILES (Non-PII display fields)
drop policy if exists "Public profiles: active peers see opted-in or co-member/author cards" on public.public_profiles;
create policy "Public profiles: active peers see opted-in or co-member/author cards"
  on public.public_profiles for select
  to authenticated
  using (public.can_view_public_profile(id));

-- 2. ANNOUNCEMENTS
drop policy if exists "Announcements: active users and admins can read notices" on public.announcements;
create policy "Announcements: active users and admins can read notices"
  on public.announcements for select
  to authenticated
  using (public.is_active_user() or public.is_admin());

drop policy if exists "Announcements: only admins can publish notices" on public.announcements;
create policy "Announcements: only admins can publish notices"
  on public.announcements for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Announcements: only admins can update notices" on public.announcements;
create policy "Announcements: only admins can update notices"
  on public.announcements for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Announcements: only admins can delete notices" on public.announcements;
create policy "Announcements: only admins can delete notices"
  on public.announcements for delete
  to authenticated
  using (public.is_admin());

-- 3. POSTS
drop policy if exists "Posts: active users see non-removed posts; admins see all" on public.posts;
create policy "Posts: active users see non-removed posts; admins see all"
  on public.posts for select
  to authenticated
  using (
    (public.is_active_user() and (status <> 'removed' or author_id = auth.uid()))
    or public.is_admin()
  );

drop policy if exists "Posts: active users can create published posts as themselves" on public.posts;
drop policy if exists "Posts: active users can create clean published posts" on public.posts;
create policy "Posts: active users can create clean published posts"
  on public.posts for insert
  to authenticated
  with check (
    public.is_active_user()
    and author_id = auth.uid()
    and status = 'published'
    and likes_count = 0
    and comments_count = 0
    and flag_reason is null
    and moderated_by is null
    and moderated_at is null
  );

drop policy if exists "Posts: authors can edit own posts; admins can moderate any post" on public.posts;
drop policy if exists "Posts: authors edit own published posts; admins moderate any post" on public.posts;
create policy "Posts: authors edit own published posts; admins moderate any post"
  on public.posts for update
  to authenticated
  using (
    (public.is_active_user() and author_id = auth.uid() and status = 'published')
    or public.is_admin()
  )
  with check (
    (public.is_active_user() and author_id = auth.uid() and status = 'published')
    or public.is_admin()
  );

drop policy if exists "Posts: authors or admins can delete posts" on public.posts;
create policy "Posts: authors or admins can delete posts"
  on public.posts for delete
  to authenticated
  using (
    (public.is_active_user() and author_id = auth.uid())
    or public.is_admin()
  );

-- 4. COMMENTS & LIKES
drop policy if exists "Comments: active users read comments on visible posts; admins read all" on public.comments;
create policy "Comments: active users read comments on visible posts; admins read all"
  on public.comments for select
  to authenticated
  using (
    (
      public.is_active_user()
      and exists (
        select 1 from public.posts p
        where p.id = post_id and p.status <> 'removed'
      )
    )
    or public.is_admin()
  );

drop policy if exists "Comments: active users can comment on published posts" on public.comments;
create policy "Comments: active users can comment on published posts"
  on public.comments for insert
  to authenticated
  with check (
    public.is_active_user()
    and author_id = auth.uid()
    and exists (
      select 1 from public.posts p
      where p.id = post_id and p.status = 'published'
    )
  );

drop policy if exists "Comments: authors can edit own comments" on public.comments;
create policy "Comments: authors can edit own comments"
  on public.comments for update
  to authenticated
  using (
    public.is_active_user()
    and author_id = auth.uid()
    and exists (
      select 1 from public.posts p
      where p.id = post_id and p.status <> 'removed'
    )
  )
  with check (
    public.is_active_user()
    and author_id = auth.uid()
  );

drop policy if exists "Comments: authors or admins can delete comments" on public.comments;
create policy "Comments: authors or admins can delete comments"
  on public.comments for delete
  to authenticated
  using (
    (public.is_active_user() and author_id = auth.uid())
    or public.is_admin()
  );

drop policy if exists "Likes: active users and admins can view likes" on public.likes;
drop policy if exists "Likes: active users see likes on visible posts; admins see all" on public.likes;
create policy "Likes: active users see likes on visible posts; admins see all"
  on public.likes for select
  to authenticated
  using (
    (
      public.is_active_user()
      and exists (
        select 1 from public.posts p
        where p.id = post_id and p.status <> 'removed'
      )
    )
    or public.is_admin()
  );

drop policy if exists "Likes: active users can like published posts as themselves" on public.likes;
create policy "Likes: active users can like published posts as themselves"
  on public.likes for insert
  to authenticated
  with check (
    public.is_active_user()
    and user_id = auth.uid()
    and exists (
      select 1 from public.posts p
      where p.id = post_id and p.status = 'published'
    )
  );

drop policy if exists "Likes: users can unlike their own likes; admins can remove" on public.likes;
create policy "Likes: users can unlike their own likes; admins can remove"
  on public.likes for delete
  to authenticated
  using (
    (public.is_active_user() and user_id = auth.uid())
    or public.is_admin()
  );

-- 5. EVENTS & EVENT REGISTRATIONS
drop policy if exists "Events: active users see approved or own events; admins see all" on public.events;
create policy "Events: active users see approved or own events; admins see all"
  on public.events for select
  to authenticated
  using (
    (public.is_active_user() and (status = 'approved' or created_by = auth.uid()))
    or public.is_admin()
  );

drop policy if exists "Events: club leads submit pending events; admins create any event" on public.events;
drop policy if exists "Events: club leads submit clean pending events; admins create any" on public.events;
create policy "Events: club leads submit clean pending events; admins create any"
  on public.events for insert
  to authenticated
  with check (
    public.is_admin()
    or (
      public.is_club_lead_or_admin()
      and created_by = auth.uid()
      and status = 'pending_review'
      and seats_taken = 0
      and approved_by is null
      and approved_at is null
    )
  );

drop policy if exists "Events: admins update any event; club leads edit own pending events" on public.events;
create policy "Events: admins update any event; club leads edit own pending events"
  on public.events for update
  to authenticated
  using (
    public.is_admin()
    or (
      public.is_club_lead_or_admin()
      and created_by = auth.uid()
      and status = 'pending_review'
    )
  )
  with check (
    public.is_admin()
    or (
      public.is_club_lead_or_admin()
      and created_by = auth.uid()
      and status = 'pending_review'
      and approved_by is null
      and approved_at is null
    )
  );

drop policy if exists "Events: admins delete any event; club leads delete own pending events" on public.events;
create policy "Events: admins delete any event; club leads delete own pending events"
  on public.events for delete
  to authenticated
  using (
    public.is_admin()
    or (
      public.is_club_lead_or_admin()
      and created_by = auth.uid()
      and status = 'pending_review'
    )
  );

drop policy if exists "Event registrations: users see own; organizers & admins see event rosters" on public.event_registrations;
drop policy if exists "Event registrations: active users see own; organizers & admins see rosters" on public.event_registrations;
create policy "Event registrations: active users see own; organizers & admins see rosters"
  on public.event_registrations for select
  to authenticated
  using (
    public.is_admin()
    or (
      public.is_active_user()
      and (
        user_id = auth.uid()
        or exists (
          select 1 from public.events e
          where e.id = event_id and e.created_by = auth.uid()
        )
      )
    )
  );

drop policy if exists "Event registrations: active users can register for approved events" on public.event_registrations;
create policy "Event registrations: active users can register for approved events"
  on public.event_registrations for insert
  to authenticated
  with check (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.status = 'approved'
    )
    and (
      (
        public.is_admin()
        and public.is_target_user_active(user_id)
      )
      or (
        public.is_active_user()
        and user_id = auth.uid()
        and status = 'registered'
      )
    )
  );

drop policy if exists "Event registrations: users update own status; admins update any" on public.event_registrations;
drop policy if exists "Event registrations: active users update own status; organizers/admins manage" on public.event_registrations;
create policy "Event registrations: active users update own status; organizers/admins manage"
  on public.event_registrations for update
  to authenticated
  using (
    public.is_admin()
    or (
      public.is_active_user()
      and (
        user_id = auth.uid()
        or exists (
          select 1 from public.events e
          where e.id = event_id and e.created_by = auth.uid()
        )
      )
    )
  )
  with check (
    public.is_admin()
    or (
      public.is_active_user()
      and (
        (user_id = auth.uid() and status in ('registered', 'cancelled'))
        or exists (
          select 1 from public.events e
          where e.id = event_id and e.created_by = auth.uid()
        )
      )
    )
  );

drop policy if exists "Event registrations: users can cancel/delete own; admins any" on public.event_registrations;
drop policy if exists "Event registrations: active users delete own; admins any" on public.event_registrations;
create policy "Event registrations: active users delete own; admins any"
  on public.event_registrations for delete
  to authenticated
  using ((public.is_active_user() and user_id = auth.uid()) or public.is_admin());

-- 6. GROUPS (Creator re-entry bypass removed; private groups strictly members-only)
drop policy if exists "Groups: public groups visible to active users; private to members/creator/admins" on public.groups;
drop policy if exists "Groups: public groups visible to active users; private to members" on public.groups;
drop policy if exists "Groups: public groups visible to active users; private strictly to active members" on public.groups;
create policy "Groups: public groups visible to active users; private strictly to active members"
  on public.groups for select
  to authenticated
  using (
    public.is_admin()
    or (
      public.is_active_user()
      and (
        visibility = 'public'
        or public.is_group_member(id)
      )
    )
  );

drop policy if exists "Groups: active users can create groups" on public.groups;
create policy "Groups: active users can create groups"
  on public.groups for insert
  to authenticated
  with check (
    public.is_active_user()
    and created_by = auth.uid()
  );

drop policy if exists "Groups: group admins or platform admins can update groups" on public.groups;
drop policy if exists "Groups: active group admins or platform admins can update groups" on public.groups;
create policy "Groups: active group admins or platform admins can update groups"
  on public.groups for update
  to authenticated
  using (public.is_group_admin(id) or public.is_admin())
  with check (public.is_group_admin(id) or public.is_admin());

drop policy if exists "Groups: group admins or platform admins can delete groups" on public.groups;
drop policy if exists "Groups: active group admins or platform admins can delete groups" on public.groups;
create policy "Groups: active group admins or platform admins can delete groups"
  on public.groups for delete
  to authenticated
  using (public.is_group_admin(id) or public.is_admin());

-- 7. GROUP MEMBERS (Creator bypass removed; private groups require admin invite/approval)
drop policy if exists "Group members: visible to group members, admins, or for public groups" on public.group_members;
drop policy if exists "Group members: visible to active members, platform admins, or public groups" on public.group_members;
create policy "Group members: visible to active members, platform admins, or public groups"
  on public.group_members for select
  to authenticated
  using (
    (
      public.is_active_user()
      and (public.is_group_member(group_id) or public.is_public_group(group_id))
    )
    or public.is_admin()
  );

drop policy if exists "Group members: users join public groups; group/platform admins add members" on public.group_members;
drop policy if exists "Group members: active users join public groups; group/platform admins add active members" on public.group_members;
create policy "Group members: active users join public groups; group/platform admins add active members"
  on public.group_members for insert
  to authenticated
  with check (
    public.is_target_user_active(user_id)
    and (
      public.is_admin()
      or public.is_group_admin(group_id)
      or (
        public.is_active_user()
        and user_id = auth.uid()
        and role = 'member'
        and public.is_public_group(group_id)
      )
    )
  );

drop policy if exists "Group members: group admins manage members; users update own read state" on public.group_members;
drop policy if exists "Group members: group admins manage members; active members update own read state" on public.group_members;
create policy "Group members: group admins manage members; active members update own read state"
  on public.group_members for update
  to authenticated
  using (
    (public.is_active_user() and (public.is_group_admin(group_id) or user_id = auth.uid()))
    or public.is_admin()
  )
  with check (
    (
      public.is_active_user()
      and (
        public.is_group_admin(group_id)
        or (user_id = auth.uid() and role = 'member')
        or (user_id = auth.uid() and public.is_group_admin(group_id))
      )
    )
    or public.is_admin()
  );

drop policy if exists "Group members: members can leave; group or platform admins can remove" on public.group_members;
drop policy if exists "Group members: active members can leave; group or platform admins remove" on public.group_members;
create policy "Group members: active members can leave; group or platform admins remove"
  on public.group_members for delete
  to authenticated
  using (
    (public.is_active_user() and (user_id = auth.uid() or public.is_group_admin(group_id)))
    or public.is_admin()
  );

-- 7B. GROUP JOIN REQUESTS (Private group approval workflow)
drop policy if exists "Group join requests: requester and group admins can view" on public.group_join_requests;
drop policy if exists "Group join requests: requester, group admins, and platform admins can view" on public.group_join_requests;
create policy "Group join requests: requester, group admins, and platform admins can view"
  on public.group_join_requests for select
  to authenticated
  using (
    public.is_admin()
    or (
      public.is_active_user()
      and (user_id = auth.uid() or public.is_group_admin(group_id))
    )
  );

drop policy if exists "Group join requests: active users can request private group entry" on public.group_join_requests;
drop policy if exists "Group join requests: active non-members can request group entry" on public.group_join_requests;
create policy "Group join requests: active non-members can request group entry"
  on public.group_join_requests for insert
  to authenticated
  with check (
    public.is_active_user()
    and user_id = auth.uid()
    and status = 'pending'
    and reviewed_by is null
    and reviewed_at is null
    and not public.is_group_member(group_id)
  );

drop policy if exists "Group join requests: group admins review requests" on public.group_join_requests;
drop policy if exists "Group join requests: group admins or platform admins review requests" on public.group_join_requests;
create policy "Group join requests: group admins or platform admins review requests"
  on public.group_join_requests for update
  to authenticated
  using (public.is_group_admin(group_id) or public.is_admin())
  with check (public.is_group_admin(group_id) or public.is_admin());

drop policy if exists "Group join requests: requester or group admins can withdraw" on public.group_join_requests;
create policy "Group join requests: requester or group admins can withdraw"
  on public.group_join_requests for delete
  to authenticated
  using (
    (
      public.is_active_user()
      and (
        (user_id = auth.uid() and status in ('pending', 'approved'))
        or public.is_group_admin(group_id)
      )
    )
    or public.is_admin()
  );

-- 8. MESSAGES (Strictly verified active group members only)
drop policy if exists "Messages: only verified group members can read messages" on public.messages;
drop policy if exists "Messages: only verified active group members can read messages" on public.messages;
create policy "Messages: only verified active group members can read messages"
  on public.messages for select
  to authenticated
  using (
    public.is_active_user()
    and public.is_group_member(group_id)
  );

drop policy if exists "Messages: only verified group members can send messages as themselves" on public.messages;
drop policy if exists "Messages: only verified active group members can send as themselves" on public.messages;
create policy "Messages: only verified active group members can send as themselves"
  on public.messages for insert
  to authenticated
  with check (
    public.is_active_user()
    and sender_id = auth.uid()
    and public.is_group_member(group_id)
  );

drop policy if exists "Messages: senders can edit their own messages while members" on public.messages;
drop policy if exists "Messages: active senders can edit own messages while members" on public.messages;
create policy "Messages: active senders can edit own messages while members"
  on public.messages for update
  to authenticated
  using (
    public.is_active_user()
    and sender_id = auth.uid()
    and public.is_group_member(group_id)
  )
  with check (
    public.is_active_user()
    and sender_id = auth.uid()
    and public.is_group_member(group_id)
  );

drop policy if exists "Messages: senders or group admins can delete messages" on public.messages;
create policy "Messages: senders or group admins can delete messages"
  on public.messages for delete
  to authenticated
  using (
    public.is_active_user()
    and (
      (sender_id = auth.uid() and public.is_group_member(group_id))
      or public.is_group_admin(group_id)
    )
  );

-- 9. NOTIFICATIONS (Active user owns their notifications; admins manage all)
drop policy if exists "Notifications: users read own notifications; admins read all" on public.notifications;
drop policy if exists "Notifications: active users read own; admins read all" on public.notifications;
create policy "Notifications: active users read own; admins read all"
  on public.notifications for select
  to authenticated
  using ((public.is_active_user() and user_id = auth.uid()) or public.is_admin());

drop policy if exists "Notifications: only admins create notifications via client" on public.notifications;
create policy "Notifications: only admins create notifications via client"
  on public.notifications for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Notifications: users mark own read; admins update any" on public.notifications;
drop policy if exists "Notifications: active users mark own read; admins update any" on public.notifications;
create policy "Notifications: active users mark own read; admins update any"
  on public.notifications for update
  to authenticated
  using ((public.is_active_user() and user_id = auth.uid()) or public.is_admin())
  with check ((public.is_active_user() and user_id = auth.uid()) or public.is_admin());

drop policy if exists "Notifications: users delete own; admins delete any" on public.notifications;
drop policy if exists "Notifications: active users delete own; admins delete any" on public.notifications;
create policy "Notifications: active users delete own; admins delete any"
  on public.notifications for delete
  to authenticated
  using ((public.is_active_user() and user_id = auth.uid()) or public.is_admin());

-- 10. RESOURCES
drop policy if exists "Resources: active users see verified or own uploads; admins see all" on public.resources;
create policy "Resources: active users see verified or own uploads; admins see all"
  on public.resources for select
  to authenticated
  using (
    (public.is_active_user() and (status = 'verified' or uploaded_by = auth.uid()))
    or public.is_admin()
  );

drop policy if exists "Resources: active users upload pending resources; admins upload any" on public.resources;
drop policy if exists "Resources: active users upload clean pending resources; admins any" on public.resources;
create policy "Resources: active users upload clean pending resources; admins any"
  on public.resources for insert
  to authenticated
  with check (
    public.is_admin()
    or (
      public.is_active_user()
      and uploaded_by = auth.uid()
      and status = 'pending'
      and verified_by is null
      and verified_at is null
    )
  );

drop policy if exists "Resources: uploaders update own metadata; admins verify or edit any" on public.resources;
drop policy if exists "Resources: uploaders update own unverified metadata; admins verify or edit any" on public.resources;
create policy "Resources: uploaders update own unverified metadata; admins verify or edit any"
  on public.resources for update
  to authenticated
  using ((public.is_active_user() and uploaded_by = auth.uid() and status <> 'verified') or public.is_admin())
  with check ((public.is_active_user() and uploaded_by = auth.uid() and status <> 'verified') or public.is_admin());

drop policy if exists "Resources: uploaders or admins can delete resources" on public.resources;
create policy "Resources: uploaders or admins can delete resources"
  on public.resources for delete
  to authenticated
  using ((public.is_active_user() and uploaded_by = auth.uid()) or public.is_admin());

-- 11. ACTIVITY LOGS (Immutable admin audit log)
drop policy if exists "Activity logs: only admins can read audit logs" on public.activity_logs;
create policy "Activity logs: only admins can read audit logs"
  on public.activity_logs for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Activity logs: only admins can append audit logs" on public.activity_logs;
create policy "Activity logs: only admins can append audit logs"
  on public.activity_logs for insert
  to authenticated
  with check (
    public.is_admin()
    and (actor_id is null or actor_id = auth.uid())
  );

-- ============================================================================
-- 17. SUPABASE REALTIME CONFIGURATION
-- ============================================================================
-- Uses replica identity default (never full) so DELETE broadcasts do not leak
-- deleted message/notification contents when rows no longer exist for RLS.

alter table public.messages replica identity default;
alter table public.notifications replica identity default;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'messages'
    ) then
      alter publication supabase_realtime add table public.messages;
    end if;

    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'notifications'
    ) then
      alter publication supabase_realtime add table public.notifications;
    end if;
  end if;
end;
$$;
