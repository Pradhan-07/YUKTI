import type { Session } from '@supabase/supabase-js';
import type {
  AnswerSubmission,
  AppNotification,
  Batch,
  BatchReview,
  BookedSession,
  CartItem,
  CmsConfig,
  Coupon,
  DemoRole,
  DoubtItem,
  Educator,
  LectureNote,
  Mentor,
  OrderRecord,
  PlannerTask,
  TestAttempt,
} from '../types';
import { clearLocalSupabaseStorage, getSupabaseClient, isSupabaseConfigured } from './supabase';

export interface HydratedCatalog {
  educators?: Educator[];
  batches?: Batch[];
  mentors?: Mentor[];
  coupons?: Coupon[];
  cms?: CmsConfig;
  homeFaqs?: { q: string; a: string }[];
}

export interface HydratedUserWorkspace {
  role: DemoRole;
  user: {
    id: string;
    name: string;
    email?: string;
    avatarUrl?: string;
    authProvider: 'phone' | 'google';
    phone: string;
    attemptYear: '2026' | '2027' | '2028';
    optionalSubject: string;
    language: 'English' | 'Hindi' | 'Hindi+English';
    hoursPerDay: number;
    signedIn: boolean;
    onboardingDone: boolean;
  };
  enrolledBatchIds: string[];
  wishlistIds: string[];
  orders: OrderRecord[];
  bookedSessions: BookedSession[];
  takenSlotIds: string[];
  completedLectureIds: string[];
  bookmarkedLectureIds: string[];
  lectureNotes: LectureNote[];
  doubts: DoubtItem[];
  testAttempts: Record<string, TestAttempt>;
  answerSubmissions: AnswerSubmission[];
  plannerTasks: PlannerTask[];
  currentAffairsBookmarks: string[];
  notifications: AppNotification[];
}

function mapEducator(row: Record<string, unknown>): Educator {
  return {
    id: String(row.id),
    name: String(row.name),
    institute: String(row.institute),
    title: String(row.title),
    bio: String(row.bio),
    avatar: String(row.avatar),
    portrait: String(row.portrait),
    rating: Number(row.rating ?? 4.8),
    studentsCount: Number(row.students_count ?? 0),
    experienceYears: Number(row.experience_years ?? 5),
    specialties: (row.specialties as string[]) ?? [],
    refundPolicyDefault: String(row.refund_policy_default ?? ''),
    status: row.status as Educator['status'],
    commissionPercent: Number(row.commission_percent ?? 15),
  };
}

function mapReview(row: Record<string, unknown>): BatchReview {
  return {
    id: String(row.id),
    studentName: String(row.student_name),
    cohort: String(row.cohort),
    rating: Number(row.rating ?? 5),
    date: String(row.review_date ?? ''),
    comment: String(row.comment ?? ''),
    educatorReply: row.educator_reply ? String(row.educator_reply) : undefined,
  };
}

function mapBatch(row: Record<string, unknown>, reviews: BatchReview[]): Batch {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: String(row.subtitle),
    featured: Boolean(row.featured),
    isNew: Boolean(row.is_new),
    surface: (row.surface as Batch['surface']) ?? undefined,
    stage: row.stage as Batch['stage'],
    categoryTag: String(row.category_tag),
    subject: String(row.subject),
    language: row.language as Batch['language'],
    mode: row.mode as Batch['mode'],
    statusChip: String(row.status_chip),
    targetBadge: String(row.target_badge),
    startDate: String(row.start_date),
    validity: String(row.validity),
    duration: String(row.duration),
    price: Number(row.price),
    mrp: Number(row.mrp),
    discountPercent: Number(row.discount_percent ?? 0),
    rating: Number(row.rating ?? 4.8),
    reviewsCount: Number(row.reviews_count ?? 0),
    enrolledCount: Number(row.enrolled_count ?? 0),
    educatorId: String(row.educator_id),
    educatorIds: (row.educator_ids as string[]) ?? [],
    instituteName: String(row.institute_name),
    image: String(row.image),
    thumbnail400: String(row.thumbnail_400),
    status: row.status as Batch['status'],
    refundPolicy: String(row.refund_policy),
    inclusions: row.inclusions as Batch['inclusions'],
    highlights: (row.highlights as string[]) ?? [],
    weeklySchedule: row.weekly_schedule as Batch['weeklySchedule'],
    syllabus: (row.syllabus as Batch['syllabus']) ?? [],
    demoLectures: (row.demo_lectures as Batch['demoLectures']) ?? [],
    updates: (row.updates as Batch['updates']) ?? [],
    reviews,
    faqs: (row.faqs as Batch['faqs']) ?? [],
    compareSpecs: row.compare_specs as Batch['compareSpecs'],
  };
}

function mapMentor(row: Record<string, unknown>): Mentor {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    role: String(row.role),
    surface: (row.surface as Mentor['surface']) ?? undefined,
    programTypes: (row.program_types as Mentor['programTypes']) ?? [],
    languages: (row.languages as Mentor['languages']) ?? [],
    optionalSubject: String(row.optional_subject),
    portrait: String(row.portrait),
    rating: Number(row.rating ?? 4.8),
    menteesCount: Number(row.mentees_count ?? 0),
    experienceSummary: String(row.experience_summary),
    bio: String(row.bio),
    achievements: (row.achievements as string[]) ?? [],
    status: row.status as Mentor['status'],
    pricing: row.pricing as Mentor['pricing'],
    availableSlots: (row.available_slots as Mentor['availableSlots']) ?? [],
  };
}

function mapOrder(row: Record<string, unknown>): OrderRecord {
  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    studentName: String(row.student_name),
    studentPhone: String(row.student_contact),
    items: (row.items as CartItem[]) ?? [],
    addonIds: (row.addon_ids as string[]) ?? [],
    addonsTotal: Number(row.addons_total ?? 0),
    mrpTotal: Number(row.mrp_total ?? 0),
    batchDiscount: Number(row.batch_discount ?? 0),
    couponCode: row.coupon_code ? String(row.coupon_code) : null,
    couponDiscount: Number(row.coupon_discount ?? 0),
    gstAmount: Number(row.gst_amount ?? 0),
    total: Number(row.total ?? 0),
    paymentMethod: row.payment_method as OrderRecord['paymentMethod'],
    status: row.status as OrderRecord['status'],
    failureReason: row.failure_reason ? String(row.failure_reason) : undefined,
    refundStatus: (row.refund_status as OrderRecord['refundStatus']) ?? 'None',
  };
}

export async function signInWithSupabaseGoogle(redirectPath = '/study'): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  // Clear only prior session tokens synchronously (preserving any new PKCE verifier)
  // without firing an async SIGNED_OUT event that races with the OAuth redirect.
  clearLocalSupabaseStorage();

  const safePath = redirectPath.startsWith('/') ? redirectPath : '/study';
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}${safePath}`,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function signInWithSupabaseGoogleToken(
  idToken: string,
  rawNonce: string
): Promise<Session> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }

  clearLocalSupabaseStorage();

  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token: idToken,
    nonce: rawNonce,
  });

  if (error || !data.session) {
    throw new Error(error?.message || 'Unable to verify Google account with Supabase.');
  }

  return data.session;
}

export async function signOutSupabase(): Promise<void> {
  clearLocalSupabaseStorage();
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    await supabase.auth.signOut({ scope: 'local' });
  } catch {
    // Best-effort sign-out
  }
  clearLocalSupabaseStorage();
}

async function getActiveSessionUserId(): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.user?.id ?? null;
}

export async function hydratePublicCatalogFromSupabase(): Promise<HydratedCatalog | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const [eduRes, batchRes, reviewRes, mentorRes, couponRes, cmsRes] = await Promise.all([
    supabase.from('educators').select('*'),
    supabase.from('batches').select('*'),
    supabase.from('batch_reviews').select('*'),
    supabase.from('mentors').select('*'),
    supabase.from('coupons').select('*'),
    supabase.from('cms_settings').select('*').eq('id', 1).maybeSingle(),
  ]);

  const result: HydratedCatalog = {};

  if (!eduRes.error && eduRes.data && eduRes.data.length > 0) {
    result.educators = eduRes.data.map((r) => mapEducator(r as Record<string, unknown>));
  }

  if (!batchRes.error && batchRes.data && batchRes.data.length > 0) {
    const reviewsByBatch = new Map<string, BatchReview[]>();
    for (const r of reviewRes.data ?? []) {
      const row = r as Record<string, unknown>;
      const batchId = String(row.batch_id);
      const list = reviewsByBatch.get(batchId) ?? [];
      list.push(mapReview(row));
      reviewsByBatch.set(batchId, list);
    }
    result.batches = batchRes.data.map((r) => {
      const row = r as Record<string, unknown>;
      return mapBatch(row, reviewsByBatch.get(String(row.id)) ?? []);
    });
  }

  if (!mentorRes.error && mentorRes.data && mentorRes.data.length > 0) {
    result.mentors = mentorRes.data.map((r) => mapMentor(r as Record<string, unknown>));
  }

  if (!couponRes.error && couponRes.data && couponRes.data.length > 0) {
    result.coupons = couponRes.data.map((r) => {
      const row = r as Record<string, unknown>;
      return {
        code: String(row.code),
        title: String(row.title),
        type: row.type as Coupon['type'],
        value: Number(row.value),
        maxDiscount: row.max_discount ? Number(row.max_discount) : undefined,
        minOrder: Number(row.min_order ?? 0),
        stageFilter: (row.stage_filter as Coupon['stageFilter']) ?? undefined,
        expired: Boolean(row.expired),
        description: String(row.description),
        usageCount: Number(row.usage_count ?? 0),
        scope: row.scope as Coupon['scope'],
      };
    });
  }

  if (!cmsRes.error && cmsRes.data) {
    const row = cmsRes.data as Record<string, unknown>;
    result.cms = {
      heroHeadline: String(row.hero_headline),
      heroSubheadline: String(row.hero_subheadline),
      offerTickerItems: (row.offer_ticker_items as string[]) ?? [],
      maintenanceMode: Boolean(row.maintenance_mode),
      platformCommissionPercent: Number(row.platform_commission_percent ?? 15),
      gstPercent: Number(row.gst_percent ?? 18),
    };
    if (Array.isArray(row.home_faqs)) {
      result.homeFaqs = row.home_faqs as { q: string; a: string }[];
    }
  }

  return result;
}

export function extractBasicUserFromSession(session: Session): {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  authProvider: 'phone' | 'google';
} {
  const meta = session.user.user_metadata ?? {};
  const appMeta = session.user.app_metadata ?? {};
  const name =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    session.user.email?.split('@')[0] ||
    'Aspirant';
  const avatarUrl =
    (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta.picture === 'string' && meta.picture) ||
    undefined;

  return {
    id: session.user.id,
    name,
    email: session.user.email || undefined,
    avatarUrl,
    authProvider: appMeta.provider === 'phone' ? 'phone' : 'google',
  };
}

export async function hydrateUserWorkspaceFromSupabase(
  session: Session
): Promise<HydratedUserWorkspace | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const uid = session.user.id;
  const fallback = extractBasicUserFromSession(session);

  try {
    const [
      profileRes,
      enrollRes,
      wishRes,
      ordersRes,
      sessionsRes,
      progressRes,
      notesRes,
      doubtsRes,
      testsRes,
      answersRes,
      plannerRes,
      caRes,
      notifRes,
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('enrollments').select('batch_id').eq('user_id', uid),
      supabase.from('wishlists').select('batch_id').eq('user_id', uid),
      supabase.from('orders').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
      supabase.from('booked_sessions').select('*').eq('user_id', uid).order('booked_at', { ascending: false }),
      supabase.from('lecture_progress').select('*').eq('user_id', uid),
      supabase.from('lecture_notes').select('*').eq('user_id', uid).order('created_at', { ascending: false }),
      supabase.from('doubts').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('test_attempts').select('*').eq('user_id', uid),
      supabase.from('answer_submissions').select('*').eq('user_id', uid).order('submitted_at', { ascending: false }),
      supabase.from('planner_tasks').select('*').eq('user_id', uid).order('created_at', { ascending: true }),
      supabase.from('current_affairs_bookmarks').select('article_id').eq('user_id', uid),
      supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(30),
    ]);

    const prof = (profileRes.data ?? {}) as Record<string, unknown>;
    const progressRows = (progressRes.data ?? []) as Array<Record<string, unknown>>;
    const testAttempts: Record<string, TestAttempt> = {};
    for (const row of (testsRes.data ?? []) as Array<Record<string, unknown>>) {
      const testId = String(row.test_id);
      testAttempts[testId] = {
        testId,
        score: Number(row.score),
        totalMarks: Number(row.total_marks),
        accuracyPercent: Number(row.accuracy_percent),
        answers: (row.answers as Record<string, number>) ?? {},
        completedAt: String(row.completed_at),
        percentile: row.percentile ? Number(row.percentile) : undefined,
        rank: row.rank ? Number(row.rank) : undefined,
      };
    }

    const bookedSessions: BookedSession[] = (sessionsRes.data ?? []).map((r) => {
      const row = r as Record<string, unknown>;
      return {
        id: String(row.id),
        mentorId: String(row.mentor_id),
        mentorName: String(row.mentor_name),
        mentorRole: String(row.mentor_role),
        programType: row.program_type as BookedSession['programType'],
        tier: row.tier as BookedSession['tier'],
        slotId: String(row.slot_id),
        slotLabel: String(row.slot_label),
        bookedAt: String(row.booked_at),
        sharedNotes: row.shared_notes ? String(row.shared_notes) : undefined,
        goalTracker: (row.goal_tracker as BookedSession['goalTracker']) ?? [],
        feedbackRating: row.feedback_rating ? Number(row.feedback_rating) : undefined,
        feedbackComment: row.feedback_comment ? String(row.feedback_comment) : undefined,
      };
    });

    return {
      role: (prof.role as DemoRole) || 'student',
      user: {
        id: uid,
        name: (typeof prof.name === 'string' && prof.name.trim()) || fallback.name,
        email: (typeof prof.email === 'string' && prof.email) || fallback.email,
        avatarUrl: (typeof prof.avatar_url === 'string' && prof.avatar_url) || fallback.avatarUrl,
        authProvider: prof.auth_provider === 'phone' ? 'phone' : fallback.authProvider,
        phone: (typeof prof.phone === 'string' && prof.phone) || '9876543210',
        attemptYear: (prof.attempt_year as '2026' | '2027' | '2028') || '2027',
        optionalSubject: (typeof prof.optional_subject === 'string' && prof.optional_subject) || 'Sociology',
        language: (prof.language as 'English' | 'Hindi' | 'Hindi+English') || 'Hindi+English',
        hoursPerDay: Number(prof.hours_per_day ?? 6),
        signedIn: true,
        onboardingDone: Boolean(prof.onboarding_done ?? true),
      },
      enrolledBatchIds: (enrollRes.data ?? []).map((r) => String((r as Record<string, unknown>).batch_id)),
      wishlistIds: (wishRes.data ?? []).map((r) => String((r as Record<string, unknown>).batch_id)),
      orders: (ordersRes.data ?? []).map((r) => mapOrder(r as Record<string, unknown>)),
      bookedSessions,
      takenSlotIds: bookedSessions.map((s) => s.slotId).filter((id) => id !== 'slot-flex'),
      completedLectureIds: progressRows.filter((r) => Boolean(r.completed)).map((r) => String(r.lecture_id)),
      bookmarkedLectureIds: progressRows.filter((r) => Boolean(r.bookmarked)).map((r) => String(r.lecture_id)),
      lectureNotes: (notesRes.data ?? []).map((r) => {
        const row = r as Record<string, unknown>;
        return {
          id: String(row.id),
          lectureId: String(row.lecture_id),
          timestamp: String(row.timestamp_label),
          text: String(row.note_text),
          createdAt: String(row.created_at),
        };
      }),
      doubts: (doubtsRes.data ?? []).map((r) => {
        const row = r as Record<string, unknown>;
        return {
          id: String(row.id),
          batchId: String(row.batch_id),
          batchTitle: String(row.batch_title),
          subject: String(row.subject),
          question: String(row.question),
          attachmentName: row.attachment_path ? String(row.attachment_path) : undefined,
          status: row.status as DoubtItem['status'],
          createdAt: String(row.created_at),
          slaNote: String(row.sla_note),
          answer: row.answer ? String(row.answer) : undefined,
          answeredBy: row.answered_by ? String(row.answered_by) : undefined,
          assignedTo: row.assigned_to ? String(row.assigned_to) : undefined,
          upvotes: Number(row.upvotes ?? 1),
        };
      }),
      testAttempts,
      answerSubmissions: (answersRes.data ?? []).map((r) => {
        const row = r as Record<string, unknown>;
        return {
          id: String(row.id),
          questionTitle: String(row.question_title),
          paper: String(row.paper),
          wordLimit: Number(row.word_limit),
          answerText: String(row.answer_text),
          attachmentName: row.attachment_path ? String(row.attachment_path) : undefined,
          submittedAt: String(row.submitted_at),
          status: row.status as AnswerSubmission['status'],
          marks: row.marks !== null && row.marks !== undefined ? Number(row.marks) : undefined,
          maxMarks: Number(row.max_marks ?? 10),
          evaluatorComment: row.evaluator_comment ? String(row.evaluator_comment) : undefined,
          modelAnswer: String(row.model_answer),
        };
      }),
      plannerTasks: (plannerRes.data ?? []).map((r) => {
        const row = r as Record<string, unknown>;
        return {
          id: String(row.id),
          subject: String(row.subject),
          kind: row.kind as PlannerTask['kind'],
          title: String(row.title),
          durationMinutes: Number(row.duration_minutes),
          done: Boolean(row.done),
        };
      }),
      currentAffairsBookmarks: (caRes.data ?? []).map((r) => String((r as Record<string, unknown>).article_id)),
      notifications: (notifRes.data ?? []).map((r) => {
        const row = r as Record<string, unknown>;
        return {
          id: String(row.id),
          title: String(row.title),
          body: String(row.body),
          createdAt: new Date(String(row.created_at)).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }),
          read: Boolean(row.read),
          targetRole: row.target_role as AppNotification['targetRole'],
          linkTo: row.link_to ? String(row.link_to) : undefined,
        };
      }),
    };
  } catch {
    return null;
  }
}

export async function processCheckoutInSupabase(payload: {
  items: CartItem[];
  addonIds: string[];
  couponCode: string | null;
  paymentMethod: OrderRecord['paymentMethod'];
  outcome: 'Completed' | 'Failed' | 'Pending';
  failureReason?: string;
}): Promise<OrderRecord | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const uid = await getActiveSessionUserId();
  if (!uid) return null;

  const compactItems = payload.items.map((item) => ({
    id: item.id,
    type: item.type,
    itemId: item.itemId,
    tier: item.tier,
    slotId: item.slotId,
    slotLabel: item.slotLabel,
  }));

  // Prefer the Edge Function when deployed; fall back cleanly to the RPC when
  // the user connected purely via Supabase Dashboard SQL Editor.
  const fnRes = await supabase.functions.invoke('checkout', {
    body: {
      items: compactItems,
      addonIds: payload.addonIds,
      couponCode: payload.couponCode,
      paymentMethod: payload.paymentMethod,
      outcome: payload.outcome,
      failureReason: payload.failureReason,
    },
  });

  if (!fnRes.error && fnRes.data?.order) {
    return mapOrder(fnRes.data.order as Record<string, unknown>);
  }

  const { data: rpcOrder, error: rpcError } = await supabase.rpc('create_checkout_order', {
    p_items: compactItems,
    p_addon_ids: payload.addonIds,
    p_coupon_code: payload.couponCode,
    p_payment_method: payload.paymentMethod,
    p_outcome: payload.outcome,
    p_failure_reason: payload.failureReason ?? null,
    p_user_id: uid,
  });

  if (rpcError || !rpcOrder) {
    throw new Error(rpcError?.message || fnRes.error?.message || 'Supabase checkout failed');
  }

  return mapOrder(rpcOrder as Record<string, unknown>);
}

export async function syncProfileToSupabase(patch: {
  name?: string;
  phone?: string;
  attemptYear?: string;
  optionalSubject?: string;
  language?: string;
  hoursPerDay?: number;
  onboardingDone?: boolean;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  const dbPatch: Record<string, unknown> = {};
  if (patch.name !== undefined) dbPatch.name = patch.name;
  if (patch.phone !== undefined) dbPatch.phone = patch.phone;
  if (patch.attemptYear !== undefined) dbPatch.attempt_year = patch.attemptYear;
  if (patch.optionalSubject !== undefined) dbPatch.optional_subject = patch.optionalSubject;
  if (patch.language !== undefined) dbPatch.language = patch.language;
  if (patch.hoursPerDay !== undefined) dbPatch.hours_per_day = patch.hoursPerDay;
  if (patch.onboardingDone !== undefined) dbPatch.onboarding_done = patch.onboardingDone;

  if (Object.keys(dbPatch).length === 0) return;
  await supabase.from('profiles').update(dbPatch).eq('id', uid);
}

export async function syncWishlistToSupabase(batchId: string, saved: boolean): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  if (saved) {
    await supabase.from('wishlists').upsert({ user_id: uid, batch_id: batchId });
  } else {
    await supabase.from('wishlists').delete().eq('user_id', uid).eq('batch_id', batchId);
  }
}

export async function syncLectureProgressToSupabase(
  lectureId: string,
  completed: boolean,
  bookmarked: boolean
): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  await supabase.from('lecture_progress').upsert({
    user_id: uid,
    lecture_id: lectureId,
    completed,
    bookmarked,
  });
}

export async function syncLectureNoteToSupabase(
  lectureId: string,
  timestampLabel: string,
  noteText: string,
  id?: string
): Promise<string | null> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return null;

  const { data } = await supabase
    .from('lecture_notes')
    .insert({
      ...(id ? { id } : {}),
      user_id: uid,
      lecture_id: lectureId,
      timestamp_label: timestampLabel,
      note_text: noteText,
    })
    .select('id')
    .single();

  return data?.id ? String(data.id) : null;
}

export async function deleteLectureNoteInSupabase(noteId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;
  await supabase.from('lecture_notes').delete().eq('id', noteId).eq('user_id', uid);
}

export async function syncDoubtToSupabase(payload: {
  id?: string;
  batchId: string;
  batchTitle: string;
  subject: string;
  question: string;
  attachmentName?: string;
}): Promise<string | null> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return null;

  const { data } = await supabase
    .from('doubts')
    .insert({
      ...(payload.id ? { id: payload.id } : {}),
      user_id: uid,
      batch_id: payload.batchId,
      batch_title: payload.batchTitle,
      subject: payload.subject,
      question: payload.question,
      attachment_path: payload.attachmentName ?? null,
    })
    .select('id')
    .single();

  return data?.id ? String(data.id) : null;
}

export async function syncTestAttemptToSupabase(attempt: TestAttempt): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  await supabase.from('test_attempts').upsert(
    {
      user_id: uid,
      test_id: attempt.testId,
      score: attempt.score,
      total_marks: attempt.totalMarks,
      accuracy_percent: attempt.accuracyPercent,
      answers: attempt.answers,
      percentile: attempt.percentile ?? null,
      rank: attempt.rank ?? null,
      completed_at: attempt.completedAt,
    },
    { onConflict: 'user_id,test_id' }
  );
}

export async function syncAnswerSubmissionToSupabase(payload: {
  questionTitle: string;
  paper: string;
  wordLimit: number;
  answerText: string;
  attachmentName?: string;
  modelAnswer: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  await supabase.from('answer_submissions').insert({
    user_id: uid,
    question_title: payload.questionTitle,
    paper: payload.paper,
    word_limit: payload.wordLimit,
    answer_text: payload.answerText,
    attachment_path: payload.attachmentName ?? null,
    model_answer: payload.modelAnswer,
  });
}

export async function syncCounsellorRequestToSupabase(payload: {
  name: string;
  phone: string;
  preferredTime: string;
  batchTitle?: string;
}): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = getSupabaseClient();
  if (!supabase) return;
  const uid = await getActiveSessionUserId();

  await supabase.from('counsellor_requests').insert({
    user_id: uid,
    name: payload.name,
    phone: payload.phone,
    preferred_time: payload.preferredTime,
    batch_title: payload.batchTitle ?? null,
  });
}

export async function syncSupportTicketToSupabase(ticket: {
  id: string;
  userName: string;
  role: DemoRole;
  subject: string;
  category: 'Payment' | 'Batch Access' | 'Mentorship' | 'Technical';
  message: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  await supabase.from('support_tickets').insert({
    id: ticket.id,
    user_id: uid,
    user_name: ticket.userName,
    role: ticket.role,
    subject: ticket.subject,
    category: ticket.category,
    message: ticket.message,
  });
}

export async function syncCurrentAffairBookmarkToSupabase(
  articleId: string,
  saved: boolean
): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  if (saved) {
    await supabase.from('current_affairs_bookmarks').upsert({ user_id: uid, article_id: articleId });
  } else {
    await supabase
      .from('current_affairs_bookmarks')
      .delete()
      .eq('user_id', uid)
      .eq('article_id', articleId);
  }
}

export async function syncPlannerTasksToSupabase(tasks: PlannerTask[]): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  await supabase.from('planner_tasks').delete().eq('user_id', uid);
  if (tasks.length === 0) return;

  await supabase.from('planner_tasks').insert(
    tasks.map((t) => ({
      id: t.id,
      user_id: uid,
      subject: t.subject,
      kind: t.kind,
      title: t.title,
      duration_minutes: t.durationMinutes,
      done: t.done,
    }))
  );
}

export async function syncPlannerTaskToggleInSupabase(
  taskId: string,
  done: boolean
): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;
  await supabase.from('planner_tasks').update({ done }).eq('id', taskId).eq('user_id', uid);
}

export async function syncMentorSessionToSupabase(
  sessionId: string,
  patch: { sharedNotes?: string; feedbackRating?: number; feedbackComment?: string }
): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  const dbPatch: Record<string, unknown> = {};
  if (patch.sharedNotes !== undefined) dbPatch.shared_notes = patch.sharedNotes;
  if (patch.feedbackRating !== undefined) dbPatch.feedback_rating = patch.feedbackRating;
  if (patch.feedbackComment !== undefined) dbPatch.feedback_comment = patch.feedbackComment;
  if (Object.keys(dbPatch).length === 0) return;

  await supabase.from('booked_sessions').update(dbPatch).eq('id', sessionId).eq('user_id', uid);
}

export async function syncDoubtUpvoteToSupabase(doubtId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;
  await supabase.rpc('toggle_doubt_upvote', { p_doubt_id: doubtId });
}

export async function syncDoubtReplyToSupabase(
  doubtId: string,
  answer: string,
  answeredBy: string
): Promise<void> {
  const supabase = getSupabaseClient();
  const uid = await getActiveSessionUserId();
  if (!supabase || !uid) return;

  await supabase
    .from('doubts')
    .update({
      status: 'Answered',
      answer,
      answered_by: answeredBy,
      sla_note: 'Answered by Educator',
    })
    .eq('id', doubtId);
}
