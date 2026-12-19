-- ============================================================================
-- Yukti IAS — Row Level Security Policies, Auth Triggers & Server RPCs
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Security Helper Functions (SECURITY DEFINER avoids RLS recursion)
-- ----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_educator_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role in ('educator', 'admin') from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_user_active()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select status = 'Active' from public.profiles where id = auth.uid()), false);
$$;

-- ----------------------------------------------------------------------------
-- 2. Auth & Privilege Protection Triggers
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_provider text;
  v_name text;
  v_avatar text;
begin
  v_provider := coalesce(
    new.raw_app_meta_data ->> 'provider',
    case when new.phone is not null then 'phone' else 'email' end
  );
  if v_provider not in ('google', 'phone', 'email') then
    v_provider := 'email';
  end if;

  v_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Aspirant'
  );

  v_avatar := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'picture'), '')
  );

  insert into public.profiles (
    id,
    role,
    name,
    email,
    phone,
    avatar_url,
    auth_provider
  )
  values (
    new.id,
    'student',
    v_name,
    new.email,
    new.phone,
    v_avatar,
    v_provider
  )
  on conflict (id) do update
    set email = coalesce(excluded.email, public.profiles.email),
        phone = coalesce(excluded.phone, public.profiles.phone),
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
        name = case
          when public.profiles.name = '' then excluded.name
          else public.profiles.name
        end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.protect_profile_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.status := old.status;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privileged_fields on public.profiles;
create trigger trg_protect_profile_privileged_fields
  before update on public.profiles
  for each row execute function public.protect_profile_privileged_fields();

-- ----------------------------------------------------------------------------
-- 3. Enable RLS on Every Table
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.educators enable row level security;
alter table public.batches enable row level security;
alter table public.batch_reviews enable row level security;
alter table public.mentors enable row level security;
alter table public.coupons enable row level security;
alter table public.checkout_addons enable row level security;
alter table public.cms_settings enable row level security;
alter table public.orders enable row level security;
alter table public.enrollments enable row level security;
alter table public.wishlists enable row level security;
alter table public.booked_sessions enable row level security;
alter table public.counsellor_requests enable row level security;
alter table public.lecture_progress enable row level security;
alter table public.lecture_notes enable row level security;
alter table public.doubts enable row level security;
alter table public.doubt_upvotes enable row level security;
alter table public.test_attempts enable row level security;
alter table public.answer_submissions enable row level security;
alter table public.planner_tasks enable row level security;
alter table public.current_affairs_bookmarks enable row level security;
alter table public.educator_applications enable row level security;
alter table public.content_library enable row level security;
alter table public.payouts enable row level security;
alter table public.support_tickets enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

-- ----------------------------------------------------------------------------
-- 4. Table Policies
-- ----------------------------------------------------------------------------

-- PROFILES
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- EDUCATORS
create policy "educators_public_read_approved"
  on public.educators for select
  using (status = 'approved' or user_id = auth.uid() or public.is_admin());

create policy "educators_manage_own_or_admin"
  on public.educators for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- BATCHES
create policy "batches_public_read_approved"
  on public.batches for select
  using (
    status = 'approved'
    or created_by = auth.uid()
    or exists (
      select 1 from public.educators e
      where e.id = batches.educator_id and e.user_id = auth.uid()
    )
    or public.is_admin()
  );

create policy "batches_educator_insert"
  on public.batches for insert
  with check (
    public.is_educator_or_admin()
    and (
      public.is_admin()
      or (created_by = auth.uid() and status in ('pending', 'draft'))
    )
  );

create policy "batches_educator_update_own_or_admin"
  on public.batches for update
  using (
    public.is_admin()
    or (
      public.is_educator_or_admin()
      and (
        created_by = auth.uid()
        or exists (
          select 1 from public.educators e
          where e.id = batches.educator_id and e.user_id = auth.uid()
        )
      )
    )
  )
  with check (
    public.is_admin()
    or (
      public.is_educator_or_admin()
      and status in ('pending', 'draft', 'changes_requested')
    )
  );

create policy "batches_admin_delete"
  on public.batches for delete
  using (public.is_admin());

-- BATCH REVIEWS
create policy "batch_reviews_public_read"
  on public.batch_reviews for select
  using (true);

create policy "batch_reviews_enrolled_insert"
  on public.batch_reviews for insert
  with check (
    auth.uid() = user_id
    and public.is_user_active()
    and exists (
      select 1 from public.enrollments e
      where e.user_id = auth.uid() and e.batch_id = batch_reviews.batch_id
    )
  );

create policy "batch_reviews_educator_reply_or_admin"
  on public.batch_reviews for update
  using (
    public.is_admin()
    or exists (
      select 1
      from public.batches b
      join public.educators e on e.id = b.educator_id
      where b.id = batch_reviews.batch_id and e.user_id = auth.uid()
    )
  );

-- MENTORS
create policy "mentors_public_read_approved"
  on public.mentors for select
  using (status = 'approved' or user_id = auth.uid() or public.is_admin());

create policy "mentors_insert_educator_or_admin"
  on public.mentors for insert
  with check (
    public.is_educator_or_admin()
    and (public.is_admin() or (user_id = auth.uid() and status in ('pending', 'draft')))
  );

create policy "mentors_update_own_or_admin"
  on public.mentors for update
  using (user_id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (user_id = auth.uid() and status in ('pending', 'draft', 'changes_requested'))
  );

-- COUPONS, ADDONS & CMS SETTINGS
create policy "coupons_authenticated_read_active"
  on public.coupons for select
  using (
    public.is_admin()
    or (auth.uid() is not null and not expired)
    or created_by = auth.uid()
  );

create policy "coupons_educator_or_admin_manage"
  on public.coupons for all
  using (public.is_admin() or (public.is_educator_or_admin() and created_by = auth.uid()))
  with check (public.is_admin() or (public.is_educator_or_admin() and created_by = auth.uid()));

create policy "checkout_addons_public_read"
  on public.checkout_addons for select
  using (active or public.is_admin());

create policy "checkout_addons_admin_manage"
  on public.checkout_addons for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "cms_settings_public_read"
  on public.cms_settings for select
  using (true);

create policy "cms_settings_admin_write"
  on public.cms_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ORDERS & ENROLLMENTS (mutated only via create_checkout_order RPC / service_role)
create policy "orders_read_own_or_admin"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "orders_admin_update"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "enrollments_read_own_or_admin"
  on public.enrollments for select
  using (auth.uid() = user_id or public.is_admin());

-- WISHLISTS
create policy "wishlists_manage_own"
  on public.wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- BOOKED MENTORSHIP SESSIONS
create policy "booked_sessions_read_own_mentor_or_admin"
  on public.booked_sessions for select
  using (
    auth.uid() = user_id
    or public.is_admin()
    or exists (
      select 1 from public.mentors m
      where m.id = booked_sessions.mentor_id and m.user_id = auth.uid()
    )
  );

create policy "booked_sessions_update_own_or_admin"
  on public.booked_sessions for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- COUNSELLOR REQUESTS
create policy "counsellor_requests_insert_any"
  on public.counsellor_requests for insert
  with check (user_id is null or auth.uid() = user_id);

create policy "counsellor_requests_read_own_or_admin"
  on public.counsellor_requests for select
  using (auth.uid() = user_id or public.is_admin());

-- STUDENT LEARNING DATA
create policy "lecture_progress_manage_own"
  on public.lecture_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "lecture_notes_manage_own"
  on public.lecture_notes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "doubts_read_authenticated"
  on public.doubts for select
  using (auth.uid() is not null);

create policy "doubts_insert_own"
  on public.doubts for insert
  with check (auth.uid() = user_id and public.is_user_active());

create policy "doubts_update_own_or_faculty"
  on public.doubts for update
  using (auth.uid() = user_id or public.is_educator_or_admin())
  with check (auth.uid() = user_id or public.is_educator_or_admin());

create policy "doubt_upvotes_manage_own"
  on public.doubt_upvotes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "test_attempts_manage_own_or_admin_read"
  on public.test_attempts for select
  using (auth.uid() = user_id or public.is_admin());

create policy "test_attempts_insert_update_own"
  on public.test_attempts for insert
  with check (auth.uid() = user_id);

create policy "test_attempts_update_own"
  on public.test_attempts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "answer_submissions_read_own_or_faculty"
  on public.answer_submissions for select
  using (auth.uid() = user_id or public.is_educator_or_admin());

create policy "answer_submissions_insert_own"
  on public.answer_submissions for insert
  with check (auth.uid() = user_id and public.is_user_active());

create policy "answer_submissions_evaluate_faculty"
  on public.answer_submissions for update
  using (public.is_educator_or_admin())
  with check (public.is_educator_or_admin());

create policy "planner_tasks_manage_own"
  on public.planner_tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "current_affairs_bookmarks_manage_own"
  on public.current_affairs_bookmarks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- OPERATIONS, MODERATION, SUPPORT, NOTIFICATIONS & AUDIT LOGS
create policy "educator_apps_read_own_or_admin"
  on public.educator_applications for select
  using (auth.uid() = user_id or public.is_admin());

create policy "educator_apps_insert_auth"
  on public.educator_applications for insert
  with check (auth.uid() = user_id);

create policy "educator_apps_admin_update"
  on public.educator_applications for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "content_library_read_faculty"
  on public.content_library for select
  using (public.is_educator_or_admin());

create policy "content_library_manage_own_or_admin"
  on public.content_library for all
  using (owner_id = auth.uid() or public.is_admin())
  with check (owner_id = auth.uid() or public.is_admin());

create policy "payouts_read_educator_or_admin"
  on public.payouts for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.educators e
      where e.id = payouts.educator_id and e.user_id = auth.uid()
    )
  );

create policy "payouts_admin_manage"
  on public.payouts for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "support_tickets_read_own_or_admin"
  on public.support_tickets for select
  using (auth.uid() = user_id or public.is_admin());

create policy "support_tickets_insert_own"
  on public.support_tickets for insert
  with check (auth.uid() = user_id);

create policy "support_tickets_admin_update"
  on public.support_tickets for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "notifications_read_targeted"
  on public.notifications for select
  using (
    public.is_admin()
    or target_user_id = auth.uid()
    or (
      target_user_id is null
      and (target_role = 'all' or target_role = public.current_user_role())
    )
  );

create policy "notifications_mark_read_targeted"
  on public.notifications for update
  using (
    public.is_admin()
    or target_user_id = auth.uid()
    or (
      target_user_id is null
      and (target_role = 'all' or target_role = public.current_user_role())
    )
  );

create policy "notifications_admin_insert"
  on public.notifications for insert
  with check (public.is_admin());

create policy "audit_logs_admin_read"
  on public.audit_logs for select
  using (public.is_admin());

create policy "audit_logs_admin_insert"
  on public.audit_logs for insert
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Storage Policies
-- ----------------------------------------------------------------------------
create policy "public_assets_read"
  on storage.objects for select
  using (bucket_id = 'public-assets');

create policy "public_assets_faculty_write"
  on storage.objects for insert
  with check (bucket_id = 'public-assets' and public.is_educator_or_admin());

create policy "student_submissions_owner_manage"
  on storage.objects for all
  using (
    bucket_id = 'student-submissions'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_educator_or_admin())
  )
  with check (
    bucket_id = 'student-submissions'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_educator_or_admin())
  );

create policy "study_materials_enrolled_or_faculty_read"
  on storage.objects for select
  using (
    bucket_id = 'study-materials'
    and (
      public.is_educator_or_admin()
      or exists (
        select 1 from public.enrollments e
        where e.user_id = auth.uid()
          and e.batch_id = (storage.foldername(name))[1]
      )
    )
  );

create policy "study_materials_faculty_write"
  on storage.objects for insert
  with check (bucket_id = 'study-materials' and public.is_educator_or_admin());

-- ----------------------------------------------------------------------------
-- 6. Server-Verified Transactional RPCs
-- ----------------------------------------------------------------------------

-- Atomic server-calculated checkout: validates catalog prices, coupons, GST,
-- slot locks, creates order + enrollments + booked mentorship sessions.
create or replace function public.create_checkout_order(
  p_items jsonb,
  p_addon_ids text[] default '{}',
  p_coupon_code text default null,
  p_payment_method text default 'UPI',
  p_outcome text default 'Completed',
  p_failure_reason text default null,
  p_user_id uuid default null,
  p_payment_reference text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid;
  v_profile public.profiles%rowtype;
  v_item jsonb;
  v_item_type text;
  v_item_id text;
  v_tier text;
  v_slot_id text;
  v_slot_label text;
  v_batch public.batches%rowtype;
  v_mentor public.mentors%rowtype;
  v_tier_price integer;
  v_mrp_total integer := 0;
  v_items_subtotal integer := 0;
  v_batch_discount integer := 0;
  v_addons_total integer := 0;
  v_coupon_discount integer := 0;
  v_gst_percent integer := 18;
  v_taxable_amount integer := 0;
  v_gst_amount integer := 0;
  v_total_payable integer := 0;
  v_coupon public.coupons%rowtype;
  v_stages text[] := '{}';
  v_normalized_items jsonb := '[]'::jsonb;
  v_order_id text;
  v_order public.orders%rowtype;
  v_contact text;
  v_session_id text;
begin
  v_uid := coalesce(auth.uid(), p_user_id);
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if auth.uid() is not null and p_user_id is not null and p_user_id <> auth.uid() then
    raise exception 'Unauthorized user mismatch';
  end if;

  if auth.uid() is not null then
    if not coalesce((select allow_demo_checkout from public.cms_settings where id = 1), false) then
      raise exception 'Direct client checkout disabled; complete payment via server checkout endpoint';
    end if;
  end if;

  select * into v_profile from public.profiles where id = v_uid;
  if not found then
    raise exception 'Profile not found';
  end if;
  if v_profile.status <> 'Active' then
    raise exception 'Account is blocked';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'At least one cart item is required';
  end if;

  if p_payment_method not in ('UPI', 'Card', 'Netbanking', 'Wallets', 'EMI') then
    raise exception 'Unsupported payment method: %', p_payment_method;
  end if;

  if p_outcome not in ('Completed', 'Pending', 'Failed') then
    raise exception 'Invalid payment outcome: %', p_outcome;
  end if;

  -- Authoritative item price lookup
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_item_type := v_item ->> 'type';
    v_item_id := v_item ->> 'itemId';

    if v_item_type = 'batch' then
      select * into v_batch
      from public.batches
      where id = v_item_id and status = 'approved';

      if not found then
        raise exception 'Batch not available: %', v_item_id;
      end if;

      v_mrp_total := v_mrp_total + v_batch.mrp;
      v_items_subtotal := v_items_subtotal + v_batch.price;
      v_stages := array_append(v_stages, v_batch.stage);

      v_normalized_items := v_normalized_items || jsonb_build_array(
        jsonb_build_object(
          'id', coalesce(v_item ->> 'id', 'cart-batch-' || v_batch.id),
          'type', 'batch',
          'itemId', v_batch.id,
          'title', v_batch.title,
          'subtitle', v_batch.subtitle,
          'thumbnail', v_batch.thumbnail_400,
          'price', v_batch.price,
          'mrp', v_batch.mrp,
          'educatorOrMentorName', v_batch.institute_name,
          'validity', v_batch.validity,
          'startDate', v_batch.start_date,
          'stage', v_batch.stage
        )
      );

    elsif v_item_type = 'mentorship' then
      select * into v_mentor
      from public.mentors
      where id = v_item_id and status = 'approved';

      if not found then
        raise exception 'Mentor not available: %', v_item_id;
      end if;

      v_tier := coalesce(v_item ->> 'tier', 'Monthly');
      if v_tier not in ('Monthly', 'Quarterly', 'Until-exam') then
        raise exception 'Invalid mentorship tier: %', v_tier;
      end if;

      v_tier_price := (v_mentor.pricing ->> v_tier)::integer;
      if v_tier_price is null then
        raise exception 'Pricing not configured for tier: %', v_tier;
      end if;

      v_slot_id := coalesce(nullif(v_item ->> 'slotId', ''), 'slot-flex');
      v_slot_label := coalesce(nullif(v_item ->> 'slotLabel', ''), 'Flexible onboarding slot');

      if v_slot_id <> 'slot-flex' and exists (
        select 1 from public.booked_sessions bs
        where bs.mentor_id = v_mentor.id and bs.slot_id = v_slot_id
      ) then
        raise exception 'Selected mentorship slot is already booked';
      end if;

      v_mrp_total := v_mrp_total + v_tier_price;
      v_items_subtotal := v_items_subtotal + v_tier_price;

      v_normalized_items := v_normalized_items || jsonb_build_array(
        jsonb_build_object(
          'id', coalesce(v_item ->> 'id', 'cart-mentor-' || v_mentor.id || '-' || v_tier),
          'type', 'mentorship',
          'itemId', v_mentor.id,
          'title', v_mentor.name || ' — ' || v_tier || ' Mentorship',
          'subtitle', v_mentor.role,
          'thumbnail', v_mentor.portrait,
          'price', v_tier_price,
          'mrp', v_tier_price,
          'educatorOrMentorName', v_mentor.name,
          'tier', v_tier,
          'slotId', v_slot_id,
          'slotLabel', v_slot_label
        )
      );
    else
      raise exception 'Unsupported cart item type: %', v_item_type;
    end if;
  end loop;

  v_batch_discount := greatest(0, v_mrp_total - v_items_subtotal);

  -- Authoritative add-on calculation
  if coalesce(array_length(p_addon_ids, 1), 0) > 0 then
    select coalesce(sum(price), 0)
    into v_addons_total
    from public.checkout_addons
    where id = any(p_addon_ids) and active = true;
  end if;

  -- Coupon validation
  if nullif(trim(coalesce(p_coupon_code, '')), '') is not null then
    select * into v_coupon
    from public.coupons
    where upper(code) = upper(trim(p_coupon_code));

    if found and not v_coupon.expired and v_items_subtotal >= v_coupon.min_order then
      if v_coupon.stage_filter is null or v_stages && v_coupon.stage_filter then
        if v_coupon.type = 'percent' then
          v_coupon_discount := round((v_items_subtotal::numeric * v_coupon.value::numeric) / 100.0)::integer;
          if v_coupon.max_discount is not null then
            v_coupon_discount := least(v_coupon_discount, v_coupon.max_discount);
          end if;
        else
          v_coupon_discount := least(v_coupon.value, v_items_subtotal);
        end if;
      end if;
    end if;
  end if;

  select coalesce(gst_percent, 18) into v_gst_percent
  from public.cms_settings
  where id = 1;

  v_taxable_amount := greatest(0, (v_items_subtotal + v_addons_total) - v_coupon_discount);
  v_gst_amount := round((v_taxable_amount::numeric * v_gst_percent::numeric) / 100.0)::integer;
  v_total_payable := v_taxable_amount + v_gst_amount;

  v_order_id := 'ORD-YK-' || lpad(floor(100000 + random() * 900000)::integer::text, 6, '0');
  v_contact := coalesce(
    nullif(v_profile.email, ''),
    nullif(v_profile.phone, ''),
    'Account #' || left(v_uid::text, 8)
  );

  insert into public.orders (
    id,
    user_id,
    student_name,
    student_contact,
    items,
    addon_ids,
    addons_total,
    mrp_total,
    batch_discount,
    coupon_code,
    coupon_discount,
    gst_amount,
    total,
    payment_method,
    status,
    failure_reason,
    refund_status,
    payment_reference
  )
  values (
    v_order_id,
    v_uid,
    coalesce(nullif(v_profile.name, ''), 'Aspirant'),
    v_contact,
    v_normalized_items,
    coalesce(p_addon_ids, '{}'),
    v_addons_total,
    v_mrp_total,
    v_batch_discount,
    case when v_coupon_discount > 0 then v_coupon.code else null end,
    v_coupon_discount,
    v_gst_amount,
    v_total_payable,
    p_payment_method,
    p_outcome,
    case when p_outcome = 'Failed' then p_failure_reason else null end,
    'None',
    p_payment_reference
  )
  returning * into v_order;

  if p_outcome = 'Completed' then
    if v_coupon_discount > 0 then
      update public.coupons
      set usage_count = usage_count + 1
      where code = v_coupon.code;
    end if;

    for v_item in select * from jsonb_array_elements(v_normalized_items)
    loop
      if (v_item ->> 'type') = 'batch' then
        insert into public.enrollments (user_id, batch_id, order_id)
        values (v_uid, v_item ->> 'itemId', v_order.id)
        on conflict (user_id, batch_id) do nothing;

        if found then
          update public.batches
          set enrolled_count = enrolled_count + 1
          where id = (v_item ->> 'itemId');
        end if;
      elsif (v_item ->> 'type') = 'mentorship' then
        v_session_id := 'sess-' || replace(gen_random_uuid()::text, '-', '');
        insert into public.booked_sessions (
          id,
          user_id,
          mentor_id,
          order_id,
          mentor_name,
          mentor_role,
          program_type,
          tier,
          slot_id,
          slot_label,
          goal_tracker
        )
        select
          v_session_id,
          v_uid,
          m.id,
          v_order.id,
          m.name,
          m.role,
          coalesce(m.program_types[1], '1-on-1 Daily Accountability'),
          v_item ->> 'tier',
          v_item ->> 'slotId',
          v_item ->> 'slotLabel',
          '[{"id":"gt-1","label":"Complete onboarding timetable review","done":false}]'::jsonb
        from public.mentors m
        where m.id = (v_item ->> 'itemId');
      end if;
    end loop;

    insert into public.notifications (title, body, target_role, target_user_id, link_to)
    values (
      'Enrolment confirmed (' || v_order.id || ')',
      coalesce(v_normalized_items -> 0 ->> 'title', 'Your cohort') || ' is now unlocked in Study Area.',
      'student',
      v_uid,
      '/study'
    );
  end if;

  return v_order;
end;
$$;

revoke all on function public.create_checkout_order(jsonb, text[], text, text, text, text, uuid, text) from public, anon;
grant execute on function public.create_checkout_order(jsonb, text[], text, text, text, text, uuid, text) to authenticated, service_role;

-- Atomic doubt upvote toggle
create or replace function public.toggle_doubt_upvote(p_doubt_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_exists boolean;
  v_upvotes integer;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select exists (
    select 1 from public.doubt_upvotes
    where user_id = v_uid and doubt_id = p_doubt_id
  ) into v_exists;

  if v_exists then
    delete from public.doubt_upvotes
    where user_id = v_uid and doubt_id = p_doubt_id;

    update public.doubts
    set upvotes = greatest(0, upvotes - 1)
    where id = p_doubt_id
    returning upvotes into v_upvotes;

    return jsonb_build_object('upvoted', false, 'upvotes', coalesce(v_upvotes, 0));
  else
    insert into public.doubt_upvotes (user_id, doubt_id)
    values (v_uid, p_doubt_id);

    update public.doubts
    set upvotes = upvotes + 1
    where id = p_doubt_id
    returning upvotes into v_upvotes;

    return jsonb_build_object('upvoted', true, 'upvotes', coalesce(v_upvotes, 1));
  end if;
end;
$$;

grant execute on function public.toggle_doubt_upvote(uuid) to authenticated;

-- Admin moderation RPC for batches with audit trail
create or replace function public.admin_moderate_batch(
  p_batch_id text,
  p_status text,
  p_featured boolean default null
)
returns public.batches
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin public.profiles%rowtype;
  v_batch public.batches%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Admin privilege required';
  end if;

  if p_status not in ('approved', 'pending', 'rejected', 'draft', 'changes_requested') then
    raise exception 'Invalid batch status: %', p_status;
  end if;

  select * into v_admin from public.profiles where id = auth.uid();

  update public.batches
  set status = p_status,
      featured = coalesce(p_featured, featured)
  where id = p_batch_id
  returning * into v_batch;

  if not found then
    raise exception 'Batch not found: %', p_batch_id;
  end if;

  insert into public.audit_logs (actor_id, actor_name, role, action, target)
  values (
    v_admin.id,
    coalesce(nullif(v_admin.name, ''), 'Admin'),
    'admin',
    'Set batch status to ' || p_status,
    v_batch.title
  );

  return v_batch;
end;
$$;

grant execute on function public.admin_moderate_batch(text, text, boolean) to authenticated;
