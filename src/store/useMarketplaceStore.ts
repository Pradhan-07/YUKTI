import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { revokeGoogleSession } from '../lib/googleAuth';
import {
  deleteLectureNoteInSupabase,
  type HydratedCatalog,
  type HydratedUserWorkspace,
  processCheckoutInSupabase,
  signOutSupabase,
  syncAnswerSubmissionToSupabase,
  syncCounsellorRequestToSupabase,
  syncCurrentAffairBookmarkToSupabase,
  syncDoubtReplyToSupabase,
  syncDoubtToSupabase,
  syncDoubtUpvoteToSupabase,
  syncLectureNoteToSupabase,
  syncLectureProgressToSupabase,
  syncMentorSessionToSupabase,
  syncPlannerTaskToggleInSupabase,
  syncPlannerTasksToSupabase,
  syncProfileToSupabase,
  syncSupportTicketToSupabase,
  syncTestAttemptToSupabase,
  syncWishlistToSupabase,
} from '../lib/supabaseSync';
import {
  initialBatches,
  initialEducators,
  initialExtraData,
  initialMentors,
  initialOrders,
  initialStudyData,
  siteContent,
} from '../data';
import type {
  AnswerSubmission,
  AppNotification,
  ApprovalStatus,
  AuditLogEntry,
  Batch,
  BookedSession,
  CartItem,
  CmsConfig,
  ContentLibraryItem,
  CounsellorRequest,
  Coupon,
  DemoRole,
  DoubtItem,
  Educator,
  EducatorApplication,
  ExamStage,
  LectureNote,
  Mentor,
  MentorshipProgramType,
  MentorshipTier,
  OrderRecord,
  PayoutRecord,
  PlannerTask,
  SupportTicket,
  TestAttempt,
} from '../types';

export interface DemoUser {
  id?: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  authProvider?: 'phone' | 'google';
  googleSub?: string;
  phone: string;
  attemptYear: '2026' | '2027' | '2028';
  optionalSubject: string;
  language: 'English' | 'Hindi' | 'Hindi+English';
  hoursPerDay: number;
  signedIn: boolean;
  onboardingDone: boolean;
}

interface MarketplaceState {
  role: DemoRole;
  user: DemoUser;
  uiLanguage: 'English' | 'Hindi';
  cookieDismissed: boolean;
  educators: Educator[];
  batches: Batch[];
  mentors: Mentor[];
  orders: OrderRecord[];
  coupons: Coupon[];
  cart: CartItem[];
  selectedAddonIds: string[];
  appliedCoupon: string | null;
  lastOrderId: string | null;

  enrolledBatchIds: string[];
  wishlistIds: string[];
  recentlyViewedIds: string[];
  completedLectureIds: string[];
  bookmarkedLectureIds: string[];
  lectureNotes: LectureNote[];
  doubts: DoubtItem[];
  testAttempts: Record<string, TestAttempt>;
  answerSubmissions: AnswerSubmission[];
  currentAffairsBookmarks: string[];
  plannerConfig: {
    subjects: string[];
    hoursPerDay: number;
    examDate: string;
    streakDays: number;
  };
  plannerTasks: PlannerTask[];

  bookedSessions: BookedSession[];
  takenSlotIds: string[];
  counsellorRequests: CounsellorRequest[];

  // Educator & Admin interconnected operational data
  educatorApplications: EducatorApplication[];
  contentLibrary: ContentLibraryItem[];
  payouts: PayoutRecord[];
  supportTickets: SupportTicket[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  studentsDirectory: {
    id: string;
    name: string;
    phone: string;
    attemptYear: string;
    batchesCount: number;
    avgScorePercent: number;
    status: 'Active' | 'Blocked';
  }[];
  cms: CmsConfig;
  homeFaqs: { q: string; a: string }[];

  // Modals & Global UI
  loginModalOpen: boolean;
  loginRedirectPath: string | null;
  counsellorModalOpen: boolean;
  counsellorBatchTitle: string | null;
  commandPaletteOpen: boolean;
  authChecking: boolean;
  authError: string | null;

  setAuthChecking: (checking: boolean) => void;
  setAuthError: (error: string | null) => void;
  applySupabaseCatalog: (catalog: HydratedCatalog) => void;
  applySupabaseSession: (sessionUser: {
    id: string;
    name: string;
    email?: string;
    avatarUrl?: string;
    authProvider: 'phone' | 'google';
  }) => void;
  applySupabaseWorkspace: (workspace: HydratedUserWorkspace) => void;
  setRole: (role: DemoRole) => void;
  setUiLanguage: (lang: 'English' | 'Hindi') => void;
  dismissCookie: () => void;
  signInWithPhone: (payload: {
    phone: string;
    role?: DemoRole;
    name?: string;
    attemptYear?: '2026' | '2027' | '2028';
    language?: 'English' | 'Hindi' | 'Hindi+English';
  }) => void;
  signInWithGoogle: (payload: {
    sub: string;
    name: string;
    email: string;
    avatarUrl?: string;
    role?: DemoRole;
  }) => void;
  completeOnboarding: (payload: {
    name?: string;
    attemptYear: '2026' | '2027' | '2028';
    optionalSubject?: string;
    language: 'English' | 'Hindi' | 'Hindi+English';
    hoursPerDay?: number;
  }) => void;
  updateUserProfile: (patch: Partial<DemoUser>) => void;
  signOut: () => void;

  openLoginModal: (redirectPath?: string | null) => void;
  closeLoginModal: () => void;
  openCounsellorModal: (batchTitle?: string | null) => void;
  closeCounsellorModal: () => void;
  setCommandPaletteOpen: (open: boolean) => void;
  submitCounsellorRequest: (req: Omit<CounsellorRequest, 'id' | 'createdAt'>) => void;

  toggleWishlist: (batchId: string) => void;
  recordRecentlyViewed: (batchId: string) => void;
  addToCart: (item: CartItem) => void;
  setCheckoutItem: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleAddon: (addonId: string) => void;

  applyCoupon: (code: string) => { ok: boolean; message: string; replaced?: boolean };
  removeCoupon: () => void;
  createCoupon: (coupon: Coupon) => void;

  processPayment: (payload: {
    paymentMethod: 'UPI' | 'Card' | 'Netbanking' | 'Wallets' | 'EMI';
    outcome: 'Completed' | 'Failed' | 'Pending';
    failureReason?: string;
    orderIdOverride?: string;
  }) => OrderRecord;
  processCheckout: (payload: {
    paymentMethod: 'UPI' | 'Card' | 'Netbanking' | 'Wallets' | 'EMI';
    outcome: 'Completed' | 'Failed' | 'Pending';
    failureReason?: string;
    orderIdOverride?: string;
  }) => Promise<OrderRecord>;
  refundOrder: (orderId: string) => void;

  toggleLectureComplete: (lectureId: string) => void;
  toggleLectureBookmark: (lectureId: string) => void;
  addLectureNote: (lectureId: string, timestamp: string, text: string) => void;
  deleteLectureNote: (noteId: string) => void;

  addDoubt: (payload: {
    batchId: string;
    batchTitle: string;
    subject: string;
    question: string;
    attachmentName?: string;
  }) => void;
  replyToDoubt: (doubtId: string, answer: string, answeredBy: string) => void;
  upvoteDoubt: (doubtId: string) => void;

  submitTestAttempt: (attempt: TestAttempt) => void;
  submitAnswerWriting: (payload: {
    questionTitle: string;
    paper: string;
    wordLimit: number;
    answerText: string;
    attachmentName?: string;
    modelAnswer: string;
  }) => void;
  evaluateAnswerSubmission: (id: string, marks: number, comment: string) => void;

  toggleCurrentAffairBookmark: (id: string) => void;
  generatePlannerTasks: (config: {
    subjects: string[];
    hoursPerDay: number;
    examDate: string;
  }) => void;
  togglePlannerTask: (taskId: string) => void;

  saveMentorSessionNote: (sessionId: string, notes: string) => void;
  submitMentorFeedback: (sessionId: string, rating: number, comment: string) => void;

  createOrUpdateBatch: (batch: Batch) => void;
  createOrUpdateMentor: (mentor: Mentor) => void;
  replyToReview: (batchId: string, reviewId: string, reply: string) => void;
  addLibraryItem: (item: ContentLibraryItem) => void;

  setBatchApproval: (batchId: string, status: ApprovalStatus) => void;
  toggleBatchFeatured: (batchId: string) => void;
  setMentorApproval: (mentorId: string, status: ApprovalStatus) => void;
  reviewEducatorApplication: (
    appId: string,
    status: 'approved' | 'changes_requested',
    note?: string
  ) => void;
  submitEducatorApplication: (
    app: Omit<EducatorApplication, 'id' | 'status' | 'submittedAt'>
  ) => void;
  setPayoutStatus: (payoutId: string, status: PayoutRecord['status']) => void;
  toggleStudentBlock: (studentId: string) => void;

  addSupportTicket: (
    ticket: Omit<SupportTicket, 'id' | 'status' | 'createdAt'>
  ) => void;
  resolveSupportTicket: (ticketId: string, reply: string) => void;

  markAllNotificationsRead: () => void;
  pushBroadcastNotification: (title: string, body: string, targetRole: DemoRole | 'all') => void;
  updateCms: (patch: Partial<CmsConfig>) => void;
  updateHomeFaqs: (faqs: { q: string; a: string }[]) => void;

  resetDemoState: () => void;
}

const seedPendingBatch: Batch = {
  id: 'batch-ir-diplomacy-pending',
  slug: 'international-relations-2027-cohort',
  title: 'India & World Affairs GS-II Intensive (Pending Review)',
  subtitle: 'Bilateral groupings, Indo-Pacific architecture, and GS-II IR answer templates.',
  featured: false,
  stage: 'Mains',
  categoryTag: 'GS2',
  subject: 'International Relations',
  language: 'English',
  mode: 'Live + Recorded',
  statusChip: 'Pending',
  targetBadge: 'Mains 2027',
  startDate: '15 Feb 2027',
  validity: '12 Months',
  duration: '55h Live',
  price: 2499,
  mrp: 5499,
  discountPercent: 55,
  rating: 4.8,
  reviewsCount: 0,
  enrolledCount: 0,
  educatorId: 'edu-arjun',
  educatorIds: ['edu-arjun'],
  instituteName: 'Samhita Prep',
  image: '/images/batches/yukti-polity-and-governance.webp',
  thumbnail400: '/images/batches/yukti-polity-and-governance-400.webp',
  status: 'pending',
  refundPolicy: '7-day 100% refund if fewer than 3 live or recorded classes are watched.',
  inclusions: {
    liveAndRecorded: true,
    classNotesPdf: true,
    dppsWithSolutions: true,
    prelimsMainsTests: true,
    doubtSupport24h: true,
    answerEvaluation: true,
    mentorConnect: false,
  },
  highlights: [
    'Focused coverage of India-Neighbourhood & multilateral summits',
    '4 Mains IR answer tests with model briefs',
  ],
  weeklySchedule: {
    thisWeek: [
      {
        date: 'Sat, 15 Feb',
        time: '05:00 PM – 07:00 PM',
        subject: 'International Relations',
        topic: 'Neighbourhood First & Indo-Pacific Maritime Architecture',
        educator: 'Arjun Deshmukh',
      },
    ],
    nextWeek: [],
  },
  syllabus: [
    {
      id: 'syl-ir-1',
      subject: 'International Relations',
      totalHours: 55,
      chapters: [
        {
          id: 'ch-ir-1',
          title: 'Bilateral & Multilateral Frameworks',
          lecturesCount: 12,
          dppsCount: 12,
          notesCount: 12,
          testsCount: 4,
          topics: ['Neighbourhood First', 'Quad & BRICS', 'UN Reforms'],
        },
      ],
    },
  ],
  demoLectures: [
    {
      id: 'demo-ir-1',
      title: 'Reading India-ASEAN trade & security shifts',
      subject: 'International Relations',
      educatorName: 'Arjun Deshmukh',
      duration: '30m',
      durationMinutes: 30,
      summary: 'Sample GS-II IR lecture.',
    },
  ],
  updates: [],
  reviews: [],
  faqs: [
    { q: 'Is current affairs included?', a: 'Yes, covering the past 18 months of summits.' },
  ],
  compareSpecs: {
    liveClasses: '55h Live',
    recordedArchive: '12 months',
    tests: '4 IR Sectional Tests',
    notes: 'Summits & treaties PDFs',
    mentorship: 'Q&A threads',
    doubtSupport: '24h doubt board',
  },
};

const seedPendingMentor: Mentor = {
  id: 'men-devansh-pending',
  slug: 'devansh-verma-pubad',
  name: 'Devansh Verma',
  role: 'Public Administration & Essay Mentor (Pending Review)',
  programTypes: ['Optional Subject', 'Mains Answer-Writing'],
  languages: ['English', 'Hindi'],
  optionalSubject: 'Public Administration',
  portrait: '/images/educators/devansh-verma.webp',
  rating: 4.8,
  menteesCount: 45,
  experienceSummary: '6 yrs mentoring (Demo Profile)',
  bio: 'Fictional demo mentor submission awaiting Admin approval. Focuses on Paper I/II administrative thinkers and 2nd ARC linkages.',
  achievements: ['Built Paper-II Indian Administration case study bank (demo)'],
  status: 'pending',
  pricing: {
    Monthly: 4100,
    Quarterly: 10999,
    'Until-exam': 22499,
  },
  availableSlots: [
    { id: 'slot-devansh-1', dateLabel: 'Fri, 19 Dec', timeLabel: '07:00 PM IST' },
  ],
};

const initialBookedSessions: BookedSession[] = [
  {
    id: 'sess-demo-1',
    mentorId: 'men-kavita',
    mentorName: 'Kavita Nambiar',
    mentorRole: 'Answer Writing & Ethics Coach',
    programType: 'Mains Answer-Writing',
    tier: 'Quarterly',
    slotId: 'slot-kavita-seed',
    slotLabel: 'Sat, 20 Dec • 05:30 PM IST',
    bookedAt: '2026-12-10T09:00:00Z',
    sharedNotes: 'Focus on tightening 15-marker Ethics introductions to under 30 words.',
    goalTracker: [
      { id: 'g1', label: 'Submit 4 Ethics case studies this week', done: true },
      { id: 'g2', label: 'Revise 2nd ARC recommendations summary', done: false },
    ],
  },
];

const initialPlannerTasks: PlannerTask[] = [
  {
    id: 'pt-1',
    subject: 'Indian Polity',
    kind: 'Lecture',
    title: 'Watch: Historical Background & Making of Constitution (78m)',
    durationMinutes: 78,
    done: true,
  },
  {
    id: 'pt-2',
    subject: 'Indian Polity',
    kind: 'DPP',
    title: 'Solve 15 Prelims MCQs on Constitutional Framework',
    durationMinutes: 25,
    done: false,
  },
  {
    id: 'pt-3',
    subject: 'Indian Economy',
    kind: 'Lecture',
    title: 'Watch: RBI Liquidity Tools & Inflation Targeting (72m)',
    durationMinutes: 72,
    done: false,
  },
  {
    id: 'pt-4',
    subject: 'Indian Polity',
    kind: 'Test',
    title: 'Attempt Prelims Diagnostic Test 01 (15m)',
    durationMinutes: 15,
    done: false,
  },
];

const initialAnswers: AnswerSubmission[] = [
  {
    id: 'ans-1',
    questionTitle:
      'Discuss how the 74th Constitutional Amendment can move from structural decentralization to genuine fiscal autonomy for Indian cities. (150 words)',
    paper: 'GS Paper II — Polity & Governance',
    wordLimit: 150,
    answerText:
      'The 74th Amendment gave Urban Local Bodies constitutional status, yet most municipalities depend heavily on state grants. Empowering State Finance Commissions, digitizing property tax rolls, and allowing creditworthy cities to issue municipal bonds can bridge the 3Fs gap.',
    submittedAt: '2026-12-15T14:30:00Z',
    status: 'Evaluated',
    marks: 7.5,
    maxMarks: 10,
    evaluatorComment:
      'Strong focus on the 3Fs and municipal bonds. Add one line citing Article 243Y (State Finance Commission) for constitutional anchor.',
    modelAnswer: initialExtraData.answerPrompts[0].modelAnswer,
  },
];

const initialNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Live class starts at 08:00 AM',
    body: 'Historical Background & Making of the Constitution by Arjun Deshmukh.',
    createdAt: 'Today, 07:30 AM',
    read: false,
    targetRole: 'student',
    linkTo: '/study/batch-prarambh-2027',
  },
  {
    id: 'notif-2',
    title: '1 batch awaiting Admin moderation',
    body: 'India & World Affairs GS-II Intensive submitted by Samhita Prep.',
    createdAt: 'Yesterday',
    read: false,
    targetRole: 'admin',
    linkTo: '/admin/batches',
  },
  {
    id: 'notif-3',
    title: 'New student doubt assigned',
    body: 'Question on SDF & M3 money supply in Indian Economy.',
    createdAt: '2h ago',
    read: false,
    targetRole: 'educator',
    linkTo: '/educator/doubts',
  },
];

export function computeCartBreakdown(
  cart: CartItem[],
  selectedAddonIds: string[],
  appliedCoupon: string | null,
  couponsList: Coupon[] = siteContent.coupons,
  gstPercent = 18
) {
  const mrpTotal = cart.reduce((sum, item) => sum + item.mrp, 0);
  const itemsSubtotal = cart.reduce((sum, item) => sum + item.price, 0);
  const batchDiscount = Math.max(0, mrpTotal - itemsSubtotal);

  const addonsTotal = selectedAddonIds.reduce((sum, id) => {
    const addon = siteContent.checkoutAddons.find((a) => a.id === id);
    return sum + (addon?.price ?? 0);
  }, 0);

  const subtotalBeforeCoupon = itemsSubtotal + addonsTotal;
  const couponObj = couponsList.find((c) => c.code === appliedCoupon);

  let couponDiscount = 0;
  if (couponObj && !couponObj.expired && itemsSubtotal >= couponObj.minOrder) {
    const stageOk =
      !couponObj.stageFilter ||
      cart.some((c) => c.stage && couponObj.stageFilter?.includes(c.stage));
    if (stageOk) {
      if (couponObj.type === 'percent') {
        const raw = Math.round((itemsSubtotal * couponObj.value) / 100);
        couponDiscount = couponObj.maxDiscount ? Math.min(raw, couponObj.maxDiscount) : raw;
      } else {
        couponDiscount = Math.min(couponObj.value, itemsSubtotal);
      }
    }
  }

  const taxableAmount = Math.max(0, subtotalBeforeCoupon - couponDiscount);
  const gstAmount = Math.round(taxableAmount * (gstPercent / 100));
  const totalPayable = taxableAmount + gstAmount;

  return {
    mrpTotal,
    itemsSubtotal,
    batchDiscount,
    addonsTotal,
    couponDiscount,
    taxableAmount,
    gstAmount,
    totalPayable,
  };
}

export const useMarketplaceStore = create<MarketplaceState>()(
  persist(
    (set, get) => ({
      role: 'student',
      user: {
        name: 'Guest',
        phone: '9876543210',
        attemptYear: '2027',
        optionalSubject: 'Sociology',
        language: 'Hindi+English',
        hoursPerDay: 6,
        signedIn: false,
        onboardingDone: true,
      },
      uiLanguage: 'English',
      cookieDismissed: false,
      educators: initialEducators.map((e) => ({ ...e, status: 'approved', commissionPercent: 15 })),
      batches: [...initialBatches, seedPendingBatch],
      mentors: [...initialMentors, seedPendingMentor],
      orders: [],
      coupons: siteContent.coupons.map((c) => ({ ...c, usageCount: 42, scope: 'global' })),
      cart: [],
      selectedAddonIds: [],
      appliedCoupon: null,
      lastOrderId: null,

      enrolledBatchIds: [],
      wishlistIds: [],
      recentlyViewedIds: [],
      completedLectureIds: [],
      bookmarkedLectureIds: [],
      lectureNotes: [],
      doubts: initialStudyData.doubts,
      testAttempts: {},
      answerSubmissions: [],
      currentAffairsBookmarks: [],
      plannerConfig: {
        subjects: ['Indian Polity', 'Indian Economy', 'Modern History'],
        hoursPerDay: 6,
        examDate: '2027-05-23',
        streakDays: 5,
      },
      plannerTasks: [],

      bookedSessions: [],
      takenSlotIds: [],
      counsellorRequests: [],

      educatorApplications: initialExtraData.educatorApplications,
      contentLibrary: initialExtraData.contentLibrary,
      payouts: initialExtraData.payouts,
      supportTickets: initialExtraData.supportTickets,
      notifications: initialNotifications,
      auditLogs: [
        {
          id: 'aud-1',
          actor: 'Marketplace Admin (Demo)',
          role: 'admin',
          action: 'Approved batch listing',
          target: 'Yukti Prarambh Foundation 2027',
          timestamp: '12 Dec 2026, 10:15 AM',
        },
      ],
      studentsDirectory: initialExtraData.studentsDirectory,
      cms: {
        heroHeadline: 'Prepare for UPSC with mentors who have walked the path',
        heroSubheadline:
          'Structured subject batches from independent educator collectives, paired with a separate 1-on-1 mentorship track.',
        offerTickerItems: [
          'Use YUKTI10 at checkout',
          'Save ₹500 with FIRST500',
          'MAINS15 for Mains & Optionals',
        ],
        maintenanceMode: false,
        platformCommissionPercent: 15,
        gstPercent: 18,
      },
      homeFaqs: siteContent.homeFaqs,

      loginModalOpen: false,
      loginRedirectPath: null,
      counsellorModalOpen: false,
      counsellorBatchTitle: null,
      commandPaletteOpen: false,
      authChecking: false,
      authError: null,

      setAuthChecking: (authChecking) => set({ authChecking }),
      setAuthError: (authError) => set({ authError }),

      applySupabaseCatalog: (catalog) =>
        set((state) => ({
          educators: catalog.educators ?? state.educators,
          batches: catalog.batches ?? state.batches,
          mentors: catalog.mentors ?? state.mentors,
          coupons: catalog.coupons ?? state.coupons,
          cms: catalog.cms ?? state.cms,
          homeFaqs: catalog.homeFaqs ?? state.homeFaqs,
        })),

      applySupabaseSession: (sessionUser) =>
        set((state) => {
          const isDifferentAccount =
            (state.user.id && state.user.id !== sessionUser.id) ||
            (state.user.email && sessionUser.email && state.user.email !== sessionUser.email);

          return {
            loginModalOpen: false,
            loginRedirectPath: null,
            authError: null,
            ...(isDifferentAccount
              ? {
                  role: 'student' as DemoRole,
                  enrolledBatchIds: [],
                  wishlistIds: [],
                  orders: [],
                  bookedSessions: [],
                  takenSlotIds: [],
                  completedLectureIds: [],
                  bookmarkedLectureIds: [],
                  lectureNotes: [],
                  testAttempts: {},
                  answerSubmissions: [],
                  plannerTasks: [],
                  currentAffairsBookmarks: [],
                  lastOrderId: null,
                }
              : {}),
            user: {
              ...state.user,
              id: sessionUser.id,
              name: sessionUser.name || 'Aspirant',
              email: sessionUser.email,
              avatarUrl: sessionUser.avatarUrl,
              authProvider: sessionUser.authProvider,
              signedIn: true,
            },
          };
        }),

      applySupabaseWorkspace: (workspace) =>
        set((state) => ({
          loginModalOpen: false,
          loginRedirectPath: null,
          role: workspace.role,
          user: workspace.user,
          enrolledBatchIds: workspace.enrolledBatchIds,
          wishlistIds: workspace.wishlistIds,
          orders: workspace.orders,
          bookedSessions: workspace.bookedSessions,
          takenSlotIds: workspace.takenSlotIds,
          completedLectureIds: workspace.completedLectureIds,
          bookmarkedLectureIds: workspace.bookmarkedLectureIds,
          lectureNotes: workspace.lectureNotes,
          doubts: workspace.doubts.length > 0 ? workspace.doubts : state.doubts,
          testAttempts: workspace.testAttempts,
          answerSubmissions: workspace.answerSubmissions,
          plannerTasks: workspace.plannerTasks,
          currentAffairsBookmarks: workspace.currentAffairsBookmarks,
          notifications:
            workspace.notifications.length > 0
              ? workspace.notifications
              : state.notifications,
        })),

      setRole: (role) => set({ role }),
      setUiLanguage: (uiLanguage) => set({ uiLanguage }),
      dismissCookie: () => set({ cookieDismissed: true }),

      signInWithPhone: ({ phone, role, name, attemptYear, language }) => {
        void signOutSupabase();
        set((state) => ({
          loginModalOpen: false,
          loginRedirectPath: null,
          role: role ?? state.role,
          enrolledBatchIds:
            state.user.authProvider === 'google' || state.enrolledBatchIds.length === 0
              ? ['batch-prarambh-2027']
              : state.enrolledBatchIds,
          wishlistIds:
            state.user.authProvider === 'google' || state.wishlistIds.length === 0
              ? ['batch-mains-lab']
              : state.wishlistIds,
          orders:
            state.user.authProvider === 'google' || state.orders.length === 0
              ? initialOrders
              : state.orders,
          bookedSessions:
            state.user.authProvider === 'google' || state.bookedSessions.length === 0
              ? initialBookedSessions
              : state.bookedSessions,
          plannerTasks:
            state.user.authProvider === 'google' || state.plannerTasks.length === 0
              ? initialPlannerTasks
              : state.plannerTasks,
          user: {
            ...state.user,
            id: undefined,
            email: undefined,
            avatarUrl: undefined,
            googleSub: undefined,
            authProvider: 'phone',
            phone: phone.replace(/\D/g, '').slice(-10) || '9876543210',
            name: name?.trim() || 'Aarav Sharma (Demo)',
            attemptYear: attemptYear ?? state.user.attemptYear,
            language: language ?? state.user.language,
            signedIn: true,
          },
        }));
      },

      signInWithGoogle: ({ sub, name, email, avatarUrl, role }) =>
        set((state) => ({
          loginModalOpen: false,
          loginRedirectPath: null,
          role: role ?? state.role,
          user: {
            ...state.user,
            id: undefined,
            name: name.trim() || email.split('@')[0] || 'Aspirant',
            email,
            avatarUrl,
            googleSub: sub,
            authProvider: 'google',
            signedIn: true,
          },
        })),

      completeOnboarding: ({ name, attemptYear, optionalSubject, language, hoursPerDay }) => {
        set((state) => ({
          user: {
            ...state.user,
            name: name?.trim() || state.user.name,
            attemptYear,
            optionalSubject: optionalSubject ?? state.user.optionalSubject,
            language,
            hoursPerDay: hoursPerDay ?? state.user.hoursPerDay,
            onboardingDone: true,
            signedIn: true,
          },
        }));
        void syncProfileToSupabase({
          name,
          attemptYear,
          optionalSubject,
          language,
          hoursPerDay,
          onboardingDone: true,
        });
      },

      updateUserProfile: (patch) => {
        set((state) => ({ user: { ...state.user, ...patch } }));
        void syncProfileToSupabase({
          name: patch.name,
          phone: patch.phone,
          attemptYear: patch.attemptYear,
          optionalSubject: patch.optionalSubject,
          language: patch.language,
          hoursPerDay: patch.hoursPerDay,
          onboardingDone: patch.onboardingDone,
        });
      },

      signOut: () => {
        revokeGoogleSession();
        void signOutSupabase();
        set({
          role: 'student',
          loginModalOpen: false,
          loginRedirectPath: null,
          user: {
            id: undefined,
            name: 'Guest',
            email: undefined,
            avatarUrl: undefined,
            googleSub: undefined,
            authProvider: undefined,
            phone: '9876543210',
            attemptYear: '2027',
            optionalSubject: 'Sociology',
            language: 'Hindi+English',
            hoursPerDay: 6,
            signedIn: false,
            onboardingDone: true,
          },
          orders: [],
          enrolledBatchIds: [],
          wishlistIds: [],
          bookedSessions: [],
          takenSlotIds: [],
          completedLectureIds: [],
          bookmarkedLectureIds: [],
          lectureNotes: [],
          doubts: initialStudyData.doubts,
          testAttempts: {},
          answerSubmissions: [],
          plannerTasks: [],
          currentAffairsBookmarks: [],
          notifications: [],
          lastOrderId: null,
        });
      },

      openLoginModal: (redirectPath = null) =>
        set({ loginModalOpen: true, loginRedirectPath: redirectPath }),

      closeLoginModal: () =>
        set({ loginModalOpen: false, loginRedirectPath: null }),

      openCounsellorModal: (batchTitle = null) =>
        set({ counsellorModalOpen: true, counsellorBatchTitle: batchTitle }),

      closeCounsellorModal: () =>
        set({ counsellorModalOpen: false, counsellorBatchTitle: null }),

      setCommandPaletteOpen: (commandPaletteOpen) => set({ commandPaletteOpen }),

      submitCounsellorRequest: (req) => {
        set((state) => ({
          counsellorRequests: [
            {
              ...req,
              id: `cns-${Date.now()}`,
              createdAt: new Date().toISOString(),
            },
            ...state.counsellorRequests,
          ],
        }));
        void syncCounsellorRequestToSupabase(req);
      },

      toggleWishlist: (batchId) => {
        const willSave = !get().wishlistIds.includes(batchId);
        set((state) => ({
          wishlistIds: state.wishlistIds.includes(batchId)
            ? state.wishlistIds.filter((id) => id !== batchId)
            : [batchId, ...state.wishlistIds],
        }));
        void syncWishlistToSupabase(batchId, willSave);
      },

      recordRecentlyViewed: (batchId) =>
        set((state) => ({
          recentlyViewedIds: [
            batchId,
            ...state.recentlyViewedIds.filter((id) => id !== batchId),
          ].slice(0, 6),
        })),

      addToCart: (item) =>
        set((state) => {
          const filtered = state.cart.filter(
            (c) => !(c.type === item.type && c.itemId === item.itemId)
          );
          return { cart: [...filtered, item] };
        }),

      setCheckoutItem: (item) =>
        set((state) => {
          const filtered = state.cart.filter(
            (c) => !(c.type === item.type && c.itemId === item.itemId)
          );
          return { cart: [item, ...filtered] };
        }),

      removeFromCart: (id) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== id),
        })),

      clearCart: () => set({ cart: [], selectedAddonIds: [], appliedCoupon: null }),

      toggleAddon: (addonId) =>
        set((state) => {
          const exists = state.selectedAddonIds.includes(addonId);
          return {
            selectedAddonIds: exists
              ? state.selectedAddonIds.filter((id) => id !== addonId)
              : [...state.selectedAddonIds, addonId],
          };
        }),

      applyCoupon: (code) => {
        const state = get();
        const normalized = code.trim().toUpperCase();
        if (!normalized) {
          return { ok: false, message: 'Enter a coupon code to apply.' };
        }
        const coupon = state.coupons.find((c) => c.code === normalized);
        if (!coupon) {
          return {
            ok: false,
            message: 'Coupon code not found. Try YUKTI10, FIRST500, or MAINS15.',
          };
        }
        if (coupon.expired) {
          return {
            ok: false,
            message: `${coupon.code} expired on 31 Dec 2025 and cannot be applied.`,
          };
        }
        const itemsSubtotal = state.cart.reduce((sum, item) => sum + item.price, 0);
        if (itemsSubtotal < coupon.minOrder) {
          return {
            ok: false,
            message: `${coupon.code} requires a minimum order of ₹${coupon.minOrder.toLocaleString('en-IN')}.`,
          };
        }
        if (
          coupon.stageFilter &&
          !state.cart.some((c) => c.stage && coupon.stageFilter?.includes(c.stage))
        ) {
          return {
            ok: false,
            message: `${coupon.code} applies only to ${coupon.stageFilter.join(' or ')} batches.`,
          };
        }

        const wasReplaced = Boolean(state.appliedCoupon && state.appliedCoupon !== coupon.code);
        const prevCode = state.appliedCoupon;
        set({ appliedCoupon: coupon.code });

        const savedEstimate =
          coupon.type === 'percent'
            ? Math.min(
                Math.round((itemsSubtotal * coupon.value) / 100),
                coupon.maxDiscount ?? Number.MAX_SAFE_INTEGER
              )
            : Math.min(coupon.value, itemsSubtotal);

        return {
          ok: true,
          replaced: wasReplaced,
          message: wasReplaced
            ? `Replaced ${prevCode} with ${coupon.code}. Saved ₹${savedEstimate.toLocaleString('en-IN')} (only 1 coupon allowed per order).`
            : `Applied ${coupon.code} — you save ₹${savedEstimate.toLocaleString('en-IN')}.`,
        };
      },

      removeCoupon: () => set({ appliedCoupon: null }),

      createCoupon: (coupon) =>
        set((state) => ({
          coupons: [coupon, ...state.coupons.filter((c) => c.code !== coupon.code)],
        })),

      processPayment: ({ paymentMethod, outcome, failureReason, orderIdOverride }) => {
        const state = get();
        const breakdown = computeCartBreakdown(
          state.cart,
          state.selectedAddonIds,
          state.appliedCoupon,
          state.coupons,
          state.cms.gstPercent
        );

        const orderId = orderIdOverride || `ORD-YK-${Math.floor(1000 + Math.random() * 9000)}`;
        const order: OrderRecord = {
          id: orderId,
          createdAt: new Date().toISOString(),
          studentName: state.user.name,
          studentPhone:
            state.user.authProvider === 'google' && state.user.email
              ? state.user.email
              : `+91 ${state.user.phone.slice(0, 5)} ${state.user.phone.slice(5)}`,
          items: [...state.cart],
          addonIds: [...state.selectedAddonIds],
          addonsTotal: breakdown.addonsTotal,
          mrpTotal: breakdown.mrpTotal,
          batchDiscount: breakdown.batchDiscount,
          couponCode: state.appliedCoupon,
          couponDiscount: breakdown.couponDiscount,
          gstAmount: breakdown.gstAmount,
          total: breakdown.totalPayable,
          paymentMethod,
          status: outcome,
          failureReason: outcome === 'Failed' ? failureReason : undefined,
          refundStatus: 'None',
        };

        if (outcome === 'Completed') {
          const newBatchIds = [...state.enrolledBatchIds];
          const newSessions = [...state.bookedSessions];
          const newTakenSlots = [...state.takenSlotIds];

          for (const item of state.cart) {
            if (item.type === 'batch') {
              if (!newBatchIds.includes(item.itemId)) {
                newBatchIds.push(item.itemId);
              }
            } else if (item.type === 'mentorship') {
              const mentor = state.mentors.find((m) => m.id === item.itemId);
              const programType: MentorshipProgramType =
                mentor?.programTypes[0] ?? '1-on-1 Daily Accountability';
              const tier: MentorshipTier = item.tier ?? 'Monthly';
              if (item.slotId && !newTakenSlots.includes(item.slotId)) {
                newTakenSlots.push(item.slotId);
              }
              newSessions.unshift({
                id: `sess-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                mentorId: item.itemId,
                mentorName: item.educatorOrMentorName,
                mentorRole: mentor?.role ?? 'UPSC Mentor',
                programType,
                tier,
                slotId: item.slotId ?? 'slot-flex',
                slotLabel: item.slotLabel ?? 'Flexible onboarding slot',
                bookedAt: new Date().toISOString(),
                goalTracker: [
                  { id: 'gt-1', label: 'Complete onboarding timetable review', done: false },
                ],
              });
            }
          }

          set({
            orders: [order, ...state.orders.filter((o) => o.id !== orderId)],
            enrolledBatchIds: newBatchIds,
            bookedSessions: newSessions,
            takenSlotIds: newTakenSlots,
            cart: [],
            selectedAddonIds: [],
            appliedCoupon: null,
            lastOrderId: order.id,
            notifications: [
              {
                id: `notif-${Date.now()}`,
                title: `Enrolment confirmed (${order.id})`,
                body: `${order.items[0]?.title ?? 'Your batch'} is now unlocked in Study Area.`,
                createdAt: 'Just now',
                read: false,
                targetRole: 'student',
                linkTo: '/study',
              },
              ...state.notifications,
            ],
          });
        } else {
          set({
            orders: [order, ...state.orders.filter((o) => o.id !== orderId)],
            lastOrderId: order.id,
          });
        }

        return order;
      },

      processCheckout: async (payload) => {
        const state = get();
        const remoteOrder = await processCheckoutInSupabase({
          items: state.cart,
          addonIds: state.selectedAddonIds,
          couponCode: state.appliedCoupon,
          paymentMethod: payload.paymentMethod,
          outcome: payload.outcome,
          failureReason: payload.failureReason,
        });

        if (!remoteOrder) {
          return get().processPayment(payload);
        }

        if (remoteOrder.status === 'Completed') {
          const newBatchIds = [...state.enrolledBatchIds];
          const newSessions = [...state.bookedSessions];
          const newTakenSlots = [...state.takenSlotIds];

          for (const item of remoteOrder.items) {
            if (item.type === 'batch' && !newBatchIds.includes(item.itemId)) {
              newBatchIds.push(item.itemId);
            } else if (item.type === 'mentorship') {
              const mentor = state.mentors.find((m) => m.id === item.itemId);
              if (item.slotId && !newTakenSlots.includes(item.slotId)) {
                newTakenSlots.push(item.slotId);
              }
              newSessions.unshift({
                id: `sess-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                mentorId: item.itemId,
                mentorName: item.educatorOrMentorName,
                mentorRole: mentor?.role ?? 'UPSC Mentor',
                programType: mentor?.programTypes[0] ?? '1-on-1 Daily Accountability',
                tier: item.tier ?? 'Monthly',
                slotId: item.slotId ?? 'slot-flex',
                slotLabel: item.slotLabel ?? 'Flexible onboarding slot',
                bookedAt: new Date().toISOString(),
                goalTracker: [
                  { id: 'gt-1', label: 'Complete onboarding timetable review', done: false },
                ],
              });
            }
          }

          set({
            orders: [remoteOrder, ...state.orders.filter((o) => o.id !== remoteOrder.id)],
            enrolledBatchIds: newBatchIds,
            bookedSessions: newSessions,
            takenSlotIds: newTakenSlots,
            cart: [],
            selectedAddonIds: [],
            appliedCoupon: null,
            lastOrderId: remoteOrder.id,
          });
        } else {
          set({
            orders: [remoteOrder, ...state.orders.filter((o) => o.id !== remoteOrder.id)],
            lastOrderId: remoteOrder.id,
          });
        }

        return remoteOrder;
      },

      refundOrder: (orderId) =>
        set((state) => ({
          orders: state.orders.map((o) =>
            o.id === orderId ? { ...o, status: 'Refunded', refundStatus: 'Refunded' } : o
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              actor: state.user.name,
              role: state.role,
              action: 'Processed order refund',
              target: orderId,
              timestamp: 'Just now',
            },
            ...state.auditLogs,
          ],
        })),

      toggleLectureComplete: (lectureId) => {
        const state = get();
        const nextCompleted = !state.completedLectureIds.includes(lectureId);
        const bookmarked = state.bookmarkedLectureIds.includes(lectureId);
        set({
          completedLectureIds: nextCompleted
            ? [...state.completedLectureIds, lectureId]
            : state.completedLectureIds.filter((id) => id !== lectureId),
        });
        void syncLectureProgressToSupabase(lectureId, nextCompleted, bookmarked);
      },

      toggleLectureBookmark: (lectureId) => {
        const state = get();
        const nextBookmarked = !state.bookmarkedLectureIds.includes(lectureId);
        const completed = state.completedLectureIds.includes(lectureId);
        set({
          bookmarkedLectureIds: nextBookmarked
            ? [...state.bookmarkedLectureIds, lectureId]
            : state.bookmarkedLectureIds.filter((id) => id !== lectureId),
        });
        void syncLectureProgressToSupabase(lectureId, completed, nextBookmarked);
      },

      addLectureNote: (lectureId, timestamp, text) => {
        const noteId = crypto.randomUUID();
        const trimmed = text.trim();
        set((state) => ({
          lectureNotes: [
            {
              id: noteId,
              lectureId,
              timestamp,
              text: trimmed,
              createdAt: new Date().toISOString(),
            },
            ...state.lectureNotes,
          ],
        }));
        void syncLectureNoteToSupabase(lectureId, timestamp, trimmed, noteId);
      },

      deleteLectureNote: (noteId) => {
        set((state) => ({
          lectureNotes: state.lectureNotes.filter((n) => n.id !== noteId),
        }));
        void deleteLectureNoteInSupabase(noteId);
      },

      addDoubt: ({ batchId, batchTitle, subject, question, attachmentName }) => {
        const doubtId = crypto.randomUUID();
        const trimmed = question.trim();
        set((state) => ({
          doubts: [
            {
              id: doubtId,
              batchId,
              batchTitle,
              subject,
              question: trimmed,
              attachmentName,
              status: 'Open',
              createdAt: new Date().toISOString(),
              slaNote: 'Faculty response within 24h',
              upvotes: 1,
            },
            ...state.doubts,
          ],
        }));
        void syncDoubtToSupabase({
          id: doubtId,
          batchId,
          batchTitle,
          subject,
          question: trimmed,
          attachmentName,
        });
      },

      replyToDoubt: (doubtId, answer, answeredBy) => {
        const trimmed = answer.trim();
        set((state) => ({
          doubts: state.doubts.map((d) =>
            d.id === doubtId
              ? {
                  ...d,
                  status: 'Answered',
                  answer: trimmed,
                  answeredBy,
                  slaNote: 'Answered by Educator',
                }
              : d
          ),
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title: 'Your doubt was answered',
              body: `${answeredBy} replied to your question.`,
              createdAt: 'Just now',
              read: false,
              targetRole: 'student',
              linkTo: '/study/doubts',
            },
            ...state.notifications,
          ],
        }));
        void syncDoubtReplyToSupabase(doubtId, trimmed, answeredBy);
      },

      upvoteDoubt: (doubtId) => {
        set((state) => ({
          doubts: state.doubts.map((d) =>
            d.id === doubtId ? { ...d, upvotes: (d.upvotes ?? 0) + 1 } : d
          ),
        }));
        void syncDoubtUpvoteToSupabase(doubtId);
      },

      submitTestAttempt: (attempt) => {
        set((state) => ({
          testAttempts: {
            ...state.testAttempts,
            [attempt.testId]: attempt,
          },
        }));
        void syncTestAttemptToSupabase(attempt);
      },

      submitAnswerWriting: ({
        questionTitle,
        paper,
        wordLimit,
        answerText,
        attachmentName,
        modelAnswer,
      }) => {
        set((state) => ({
          answerSubmissions: [
            {
              id: `ans-${Date.now()}`,
              questionTitle,
              paper,
              wordLimit,
              answerText,
              attachmentName,
              submittedAt: new Date().toISOString(),
              status: 'Pending Evaluation',
              maxMarks: 10,
              modelAnswer,
            },
            ...state.answerSubmissions,
          ],
        }));
        void syncAnswerSubmissionToSupabase({
          questionTitle,
          paper,
          wordLimit,
          answerText,
          attachmentName,
          modelAnswer,
        });
      },

      evaluateAnswerSubmission: (id, marks, comment) =>
        set((state) => ({
          answerSubmissions: state.answerSubmissions.map((a) =>
            a.id === id
              ? { ...a, status: 'Evaluated', marks, evaluatorComment: comment }
              : a
          ),
        })),

      toggleCurrentAffairBookmark: (id) => {
        const willSave = !get().currentAffairsBookmarks.includes(id);
        set((state) => ({
          currentAffairsBookmarks: willSave
            ? [...state.currentAffairsBookmarks, id]
            : state.currentAffairsBookmarks.filter((i) => i !== id),
        }));
        void syncCurrentAffairBookmarkToSupabase(id, willSave);
      },

      generatePlannerTasks: ({ subjects, hoursPerDay, examDate }) => {
        const chosen = subjects.length > 0 ? subjects : ['Indian Polity', 'Indian Economy'];
        const totalMinutes = Math.max(2, hoursPerDay) * 60;
        const generated: PlannerTask[] = [];
        let acc = 0;

        for (const subj of chosen) {
          if (acc + 65 <= totalMinutes) {
            generated.push({
              id: crypto.randomUUID(),
              subject: subj,
              kind: 'Lecture',
              title: `${subj}: Core concept lecture & class notes review`,
              durationMinutes: 65,
              done: false,
            });
            acc += 65;
          }
          if (acc + 30 <= totalMinutes) {
            generated.push({
              id: crypto.randomUUID(),
              subject: subj,
              kind: 'DPP',
              title: `${subj}: Solve 15-question daily DPP + error log`,
              durationMinutes: 30,
              done: false,
            });
            acc += 30;
          }
        }
        if (acc + 30 <= totalMinutes || generated.length < 2) {
          generated.push({
            id: crypto.randomUUID(),
            subject: chosen[0],
            kind: 'Test',
            title: `Timed 15-MCQ revision test & PYQ recall`,
            durationMinutes: 30,
            done: false,
          });
        }

        set((state) => ({
          plannerConfig: {
            ...state.plannerConfig,
            subjects: chosen,
            hoursPerDay,
            examDate,
          },
          plannerTasks: generated,
        }));
        void syncPlannerTasksToSupabase(generated);
      },

      togglePlannerTask: (taskId) => {
        const target = get().plannerTasks.find((t) => t.id === taskId);
        const nextDone = target ? !target.done : true;
        set((state) => ({
          plannerTasks: state.plannerTasks.map((t) =>
            t.id === taskId ? { ...t, done: !t.done } : t
          ),
        }));
        void syncPlannerTaskToggleInSupabase(taskId, nextDone);
      },

      saveMentorSessionNote: (sessionId, notes) => {
        set((state) => ({
          bookedSessions: state.bookedSessions.map((s) =>
            s.id === sessionId ? { ...s, sharedNotes: notes } : s
          ),
        }));
        void syncMentorSessionToSupabase(sessionId, { sharedNotes: notes });
      },

      submitMentorFeedback: (sessionId, rating, comment) => {
        set((state) => ({
          bookedSessions: state.bookedSessions.map((s) =>
            s.id === sessionId
              ? { ...s, feedbackRating: rating, feedbackComment: comment }
              : s
          ),
        }));
        void syncMentorSessionToSupabase(sessionId, {
          feedbackRating: rating,
          feedbackComment: comment,
        });
      },

      createOrUpdateBatch: (batch) =>
        set((state) => {
          const exists = state.batches.some((b) => b.id === batch.id);
          return {
            batches: exists
              ? state.batches.map((b) => (b.id === batch.id ? batch : b))
              : [batch, ...state.batches],
            notifications: [
              {
                id: `notif-${Date.now()}`,
                title: 'New batch submitted for moderation',
                body: `${batch.title} is awaiting Admin approval.`,
                createdAt: 'Just now',
                read: false,
                targetRole: 'admin',
                linkTo: '/admin/batches',
              },
              ...state.notifications,
            ],
          };
        }),

      createOrUpdateMentor: (mentor) =>
        set((state) => {
          const exists = state.mentors.some((m) => m.id === mentor.id);
          return {
            mentors: exists
              ? state.mentors.map((m) => (m.id === mentor.id ? mentor : m))
              : [mentor, ...state.mentors],
          };
        }),

      replyToReview: (batchId, reviewId, reply) =>
        set((state) => ({
          batches: state.batches.map((b) =>
            b.id === batchId
              ? {
                  ...b,
                  reviews: b.reviews.map((r) =>
                    r.id === reviewId ? { ...r, educatorReply: reply } : r
                  ),
                }
              : b
          ),
        })),

      addLibraryItem: (item) =>
        set((state) => ({
          contentLibrary: [item, ...state.contentLibrary],
        })),

      setBatchApproval: (batchId, status) =>
        set((state) => {
          const target = state.batches.find((b) => b.id === batchId);
          return {
            batches: state.batches.map((b) =>
              b.id === batchId
                ? { ...b, status, statusChip: status === 'approved' ? 'Live' : status }
                : b
            ),
            auditLogs: [
              {
                id: `aud-${Date.now()}`,
                actor: state.user.name,
                role: state.role,
                action: `Set batch status to ${status}`,
                target: target?.title ?? batchId,
                timestamp: 'Just now',
              },
              ...state.auditLogs,
            ],
          };
        }),

      toggleBatchFeatured: (batchId) =>
        set((state) => ({
          batches: state.batches.map((b) =>
            b.id === batchId ? { ...b, featured: !b.featured } : b
          ),
        })),

      setMentorApproval: (mentorId, status) =>
        set((state) => ({
          mentors: state.mentors.map((m) => (m.id === mentorId ? { ...m, status } : m)),
        })),

      reviewEducatorApplication: (appId, status, note) =>
        set((state) => ({
          educatorApplications: state.educatorApplications.map((a) =>
            a.id === appId ? { ...a, status, reviewNote: note } : a
          ),
        })),

      submitEducatorApplication: (app) =>
        set((state) => ({
          educatorApplications: [
            {
              ...app,
              id: `app-${Date.now()}`,
              status: 'pending',
              submittedAt: new Date().toISOString(),
            },
            ...state.educatorApplications,
          ],
        })),

      setPayoutStatus: (payoutId, status) =>
        set((state) => ({
          payouts: state.payouts.map((p) => (p.id === payoutId ? { ...p, status } : p)),
        })),

      toggleStudentBlock: (studentId) =>
        set((state) => ({
          studentsDirectory: state.studentsDirectory.map((s) =>
            s.id === studentId
              ? { ...s, status: s.status === 'Active' ? 'Blocked' : 'Active' }
              : s
          ),
        })),

      addSupportTicket: (ticket) => {
        const id = `TKT-${Math.floor(400 + Math.random() * 599)}`;
        set((state) => ({
          supportTickets: [
            {
              ...ticket,
              id,
              status: 'Open',
              createdAt: new Date().toISOString(),
            },
            ...state.supportTickets,
          ],
        }));
        void syncSupportTicketToSupabase({ ...ticket, id });
      },

      resolveSupportTicket: (ticketId, reply) =>
        set((state) => ({
          supportTickets: state.supportTickets.map((t) =>
            t.id === ticketId ? { ...t, status: 'Resolved', reply } : t
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      pushBroadcastNotification: (title, body, targetRole) =>
        set((state) => ({
          notifications: [
            {
              id: `notif-${Date.now()}`,
              title,
              body,
              createdAt: 'Just now',
              read: false,
              targetRole,
            },
            ...state.notifications,
          ],
        })),

      updateCms: (patch) =>
        set((state) => ({ cms: { ...state.cms, ...patch } })),

      updateHomeFaqs: (homeFaqs) => set({ homeFaqs }),

      resetDemoState: () => {
        revokeGoogleSession();
        set({
          role: 'student',
          user: {
            name: 'Aarav Sharma (Demo)',
            email: undefined,
            avatarUrl: undefined,
            googleSub: undefined,
            authProvider: undefined,
            phone: '9876543210',
            attemptYear: '2027',
            optionalSubject: 'Sociology',
            language: 'Hindi+English',
            hoursPerDay: 6,
            signedIn: false,
            onboardingDone: true,
          },
          educators: initialEducators.map((e) => ({
            ...e,
            status: 'approved',
            commissionPercent: 15,
          })),
          batches: [...initialBatches, seedPendingBatch],
          mentors: [...initialMentors, seedPendingMentor],
          orders: initialOrders,
          coupons: siteContent.coupons.map((c) => ({ ...c, usageCount: 42, scope: 'global' })),
          cart: [],
          selectedAddonIds: [],
          appliedCoupon: null,
          lastOrderId: null,
          enrolledBatchIds: ['batch-prarambh-2027'],
          wishlistIds: ['batch-mains-lab'],
          completedLectureIds: ['lec-pol-2'],
          bookmarkedLectureIds: ['lec-pol-1'],
          lectureNotes: [],
          doubts: initialStudyData.doubts,
          testAttempts: {},
          answerSubmissions: initialAnswers,
          plannerTasks: initialPlannerTasks,
          bookedSessions: initialBookedSessions,
          takenSlotIds: [],
          counsellorRequests: [],
          educatorApplications: initialExtraData.educatorApplications,
          contentLibrary: initialExtraData.contentLibrary,
          payouts: initialExtraData.payouts,
          supportTickets: initialExtraData.supportTickets,
          notifications: initialNotifications,
        });
      },
    }),
    {
      name: 'yukti-ias-marketplace-v3',
      partialize: (state) => {
        const {
          loginModalOpen: _loginModalOpen,
          loginRedirectPath: _loginRedirectPath,
          counsellorModalOpen: _counsellorModalOpen,
          counsellorBatchTitle: _counsellorBatchTitle,
          commandPaletteOpen: _commandPaletteOpen,
          authChecking: _authChecking,
          authError: _authError,
          ...persisted
        } = state;
        return persisted;
      },
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<MarketplaceState> | undefined;
        const isSignedIn = Boolean(persisted?.user?.signedIn);
        return {
          ...currentState,
          ...persisted,
          ...(isSignedIn
            ? {}
            : {
                role: 'student' as DemoRole,
                user: currentState.user,
                orders: [],
                enrolledBatchIds: [],
                wishlistIds: [],
                bookedSessions: [],
                takenSlotIds: [],
                completedLectureIds: [],
                bookmarkedLectureIds: [],
                lectureNotes: [],
                testAttempts: {},
                answerSubmissions: [],
                plannerTasks: [],
                currentAffairsBookmarks: [],
              }),
          loginModalOpen: false,
          loginRedirectPath: null,
          counsellorModalOpen: false,
          counsellorBatchTitle: null,
          commandPaletteOpen: false,
          authChecking: false,
          authError: null,
        };
      },
    }
  )
);

export type { ExamStage };
