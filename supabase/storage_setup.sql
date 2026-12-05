-- ============================================================================
-- Campus Connect — Supabase Storage Buckets & RLS Security Policies
-- ============================================================================
-- Run AFTER `supabase/campus_connect_schema.sql` in the Supabase SQL Editor
-- (requires project owner / `supabase_storage_admin` privileges) OR configure
-- the buckets in Supabase Dashboard -> Storage and apply the `storage.objects`
-- policies below.
--
-- Security Model:
-- 1. ALL buckets are PRIVATE (`public = false`). Access files via short-lived
--    signed URLs (`supabase.storage.from(bucket).createSignedUrl(path, 60)`).
-- 2. Never expose SUPABASE_SERVICE_ROLE_KEY in browser code.
-- 3. `allowed_mime_types` checks Content-Type at the Storage API, which is not
--    a substitute for server-side magic-byte inspection / malware scanning.
--    Add an Edge Function / Storage webhook scanner for untrusted uploads
--    before production launch.
-- ============================================================================

-- Helper: safely parse UUID folder names without throwing cast errors
create or replace function public.try_parse_uuid(input_text text)
returns uuid
language sql
immutable
set search_path = public
as $$
  select case
    when input_text ~* '\A[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\Z'
      then input_text::uuid
    else null
  end;
$$;

revoke all on function public.try_parse_uuid(text) from public, anon;
grant execute on function public.try_parse_uuid(text) to authenticated, service_role;

-- Helper: validate exact folder depth, non-empty filename, and reject '.', '..', or '//' segments
create or replace function public.is_safe_storage_key(object_name text, expected_depth integer)
returns boolean
language sql
immutable
set search_path = public, storage
as $$
  select case
    when object_name is null or expected_depth is null or expected_depth < 1 then false
    else (
      array_length(storage.foldername(object_name), 1) = expected_depth
      and char_length(coalesce(storage.filename(object_name), '')) > 0
      and storage.filename(object_name) not in ('.', '..')
      and not (storage.foldername(object_name) && array['.', '..', '']::text[])
    )
  end;
$$;

revoke all on function public.is_safe_storage_key(text, integer) from public, anon;
grant execute on function public.is_safe_storage_key(text, integer) to authenticated, service_role;

-- 1. CREATE PRIVATE BUCKETS WITH SIZE & MIME LIMITS
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'avatars',
    'avatars',
    false,
    2097152, -- 2 MB
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'group-covers',
    'group-covers',
    false,
    5242880, -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'message-attachments',
    'message-attachments',
    false,
    10485760, -- 10 MB
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/plain']
  ),
  (
    'study-resources',
    'study-resources',
    false,
    26214400, -- 25 MB
    array[
      'application/pdf',
      'image/jpeg',
      'image/png',
      'text/plain',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
  )
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 2. AVATARS POLICIES (Path convention: {user_id}/{filename})
-- Consistent with `profiles.preferences->>'public_profile'` & `public_profiles`:
--   * Platform admins (`is_admin()`) can read any avatar.
--   * Owners can always read their own avatar (`{auth.uid()}/{filename}`).
--   * Active peers (`is_active_user()`) can read an active user's avatar only
--     when `can_view_public_profile()` permits it (i.e. `public_profile = true`
--     in `public_profiles.is_public`, or shared group membership, or non-removed
--     post/comment authorship). Suspended/pending users' avatars are hidden.
drop policy if exists "Avatars: active users or admins can read" on storage.objects;
drop policy if exists "Avatars: owner, admin, or permitted peers can read" on storage.objects;
create policy "Avatars: owner, admin, or permitted peers can read"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      public.is_admin()
      or (
        public.is_safe_storage_key(name, 1)
        and public.can_view_public_profile(
          public.try_parse_uuid((storage.foldername(name))[1])
        )
      )
    )
  );

drop policy if exists "Avatars: owner uploads to own folder" on storage.objects;
create policy "Avatars: owner uploads to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and public.is_active_user()
    and public.is_safe_storage_key(name, 1)
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Avatars: owner or admin updates" on storage.objects;
create policy "Avatars: owner or admin updates"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      public.is_admin()
      or (
        public.is_active_user()
        and public.is_safe_storage_key(name, 1)
        and (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  )
  with check (
    bucket_id = 'avatars'
    and public.is_safe_storage_key(name, 1)
    and public.try_parse_uuid((storage.foldername(name))[1]) is not null
    and (
      public.is_admin()
      or (
        public.is_active_user()
        and (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  );

drop policy if exists "Avatars: owner or admin deletes" on storage.objects;
create policy "Avatars: owner or admin deletes"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (
      public.is_admin()
      or (
        public.is_active_user()
        and public.is_safe_storage_key(name, 1)
        and (storage.foldername(name))[1] = auth.uid()::text
      )
    )
  );

-- 3. GROUP COVERS POLICIES (Path convention: {group_id}/{filename})
drop policy if exists "Group covers: active members or public group readers" on storage.objects;
create policy "Group covers: active members or public group readers"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'group-covers'
    and (
      public.is_admin()
      or (
        public.is_active_user()
        and public.is_safe_storage_key(name, 1)
        and (
          public.is_public_group(public.try_parse_uuid((storage.foldername(name))[1]))
          or public.is_group_member(public.try_parse_uuid((storage.foldername(name))[1]))
        )
      )
    )
  );

drop policy if exists "Group covers: only group admins or platform admins upload" on storage.objects;
create policy "Group covers: only group admins or platform admins upload"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'group-covers'
    and public.is_safe_storage_key(name, 1)
    and public.try_parse_uuid((storage.foldername(name))[1]) is not null
    and (
      public.is_admin()
      or public.is_group_admin(public.try_parse_uuid((storage.foldername(name))[1]))
    )
  );

drop policy if exists "Group covers: only group admins or platform admins update" on storage.objects;
create policy "Group covers: only group admins or platform admins update"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'group-covers'
    and (
      public.is_admin()
      or (
        public.is_safe_storage_key(name, 1)
        and public.is_group_admin(public.try_parse_uuid((storage.foldername(name))[1]))
      )
    )
  )
  with check (
    bucket_id = 'group-covers'
    and public.is_safe_storage_key(name, 1)
    and public.try_parse_uuid((storage.foldername(name))[1]) is not null
    and (
      public.is_admin()
      or public.is_group_admin(public.try_parse_uuid((storage.foldername(name))[1]))
    )
  );

drop policy if exists "Group covers: only group admins or platform admins delete" on storage.objects;
create policy "Group covers: only group admins or platform admins delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'group-covers'
    and (
      public.is_admin()
      or (
        public.is_safe_storage_key(name, 1)
        and public.is_group_admin(public.try_parse_uuid((storage.foldername(name))[1]))
      )
    )
  );

-- 4. MESSAGE ATTACHMENTS POLICIES (Path convention: {group_id}/{user_id}/{filename})
drop policy if exists "Message attachments: active group members only" on storage.objects;
create policy "Message attachments: active group members only"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'message-attachments'
    and public.is_active_user()
    and public.is_safe_storage_key(name, 2)
    and public.is_group_member(public.try_parse_uuid((storage.foldername(name))[1]))
  );

drop policy if exists "Message attachments: active group members upload to own subfolder" on storage.objects;
create policy "Message attachments: active group members upload to own subfolder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'message-attachments'
    and public.is_active_user()
    and public.is_safe_storage_key(name, 2)
    and public.is_group_member(public.try_parse_uuid((storage.foldername(name))[1]))
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "Message attachments: sender or group admin can delete" on storage.objects;
create policy "Message attachments: sender or group admin can delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'message-attachments'
    and public.is_active_user()
    and public.is_safe_storage_key(name, 2)
    and (
      (
        (storage.foldername(name))[2] = auth.uid()::text
        and public.is_group_member(public.try_parse_uuid((storage.foldername(name))[1]))
      )
      or public.is_group_admin(public.try_parse_uuid((storage.foldername(name))[1]))
    )
  );

-- 5. STUDY RESOURCES POLICIES (Path convention: {uploader_id}/{resource_id}/{filename})
-- Only verified resources (or uploader's own pending uploads, or admins) can be read.
drop policy if exists "Study resources: verified files, own uploads, or admins" on storage.objects;
create policy "Study resources: verified files, own uploads, or admins"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'study-resources'
    and (
      public.is_admin()
      or (
        public.is_active_user()
        and public.is_safe_storage_key(name, 2)
        and (
          (storage.foldername(name))[1] = auth.uid()::text
          or exists (
            select 1
            from public.resources r
            where r.id = public.try_parse_uuid((storage.foldername(name))[2])
              and r.status = 'verified'
              and (
                r.uploaded_by is null
                or r.uploaded_by = public.try_parse_uuid((storage.foldername(name))[1])
              )
          )
        )
      )
    )
  );

drop policy if exists "Study resources: active users upload to own folder" on storage.objects;
create policy "Study resources: active users upload to own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'study-resources'
    and public.is_safe_storage_key(name, 2)
    and public.try_parse_uuid((storage.foldername(name))[1]) is not null
    and public.try_parse_uuid((storage.foldername(name))[2]) is not null
    and (
      public.is_admin()
      or (
        public.is_active_user()
        and (storage.foldername(name))[1] = auth.uid()::text
        and not exists (
          select 1
          from public.resources r
          where r.id = public.try_parse_uuid((storage.foldername(name))[2])
            and (
              r.uploaded_by is distinct from auth.uid()
              or r.status = 'verified'
            )
        )
      )
    )
  );

drop policy if exists "Study resources: uploader or admin updates" on storage.objects;
create policy "Study resources: uploader or admin updates"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'study-resources'
    and (
      public.is_admin()
      or (
        public.is_active_user()
        and public.is_safe_storage_key(name, 2)
        and (storage.foldername(name))[1] = auth.uid()::text
        and not exists (
          select 1
          from public.resources r
          where r.id = public.try_parse_uuid((storage.foldername(name))[2])
            and r.status = 'verified'
        )
      )
    )
  )
  with check (
    bucket_id = 'study-resources'
    and public.is_safe_storage_key(name, 2)
    and public.try_parse_uuid((storage.foldername(name))[1]) is not null
    and public.try_parse_uuid((storage.foldername(name))[2]) is not null
    and (
      public.is_admin()
      or (
        public.is_active_user()
        and (storage.foldername(name))[1] = auth.uid()::text
        and not exists (
          select 1
          from public.resources r
          where r.id = public.try_parse_uuid((storage.foldername(name))[2])
            and (
              r.uploaded_by is distinct from auth.uid()
              or r.status = 'verified'
            )
        )
      )
    )
  );

drop policy if exists "Study resources: uploader or admin deletes" on storage.objects;
create policy "Study resources: uploader or admin deletes"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'study-resources'
    and (
      public.is_admin()
      or (
        public.is_active_user()
        and public.is_safe_storage_key(name, 2)
        and (storage.foldername(name))[1] = auth.uid()::text
        and not exists (
          select 1
          from public.resources r
          where r.id = public.try_parse_uuid((storage.foldername(name))[2])
            and r.status = 'verified'
        )
      )
    )
  );
