export type DemoRole = 'student' | 'educator' | 'admin';

export type ExamStage =
  | 'Foundation'
  | 'Prelims'
  | 'Mains'
  | 'CSAT'
  | 'GS'
  | 'Optional'
  | 'Current affairs'
  | 'Interview';

export type BatchLanguage = 'English' | 'Hindi' | 'Hindi+English';
export type BatchMode = 'Live + Recorded' | 'Live' | 'Recorded';
export type ApprovalStatus = 'approved' | 'pending' | 'rejected' | 'draft' | 'changes_requested';

export interface Educator {
  id: string;
  name: string;
  institute: string;
  title: string;
  bio: string;
  avatar: string;
  portrait: string;
  rating: number;
  studentsCount: number;
  experienceYears: number;
  specialties: string[];
  refundPolicyDefault: string;
  status?: ApprovalStatus;
  commissionPercent?: number;
}

export interface ScheduleRow {
  date: string;
  time: string;
  subject: string;
  topic: string;
  educator: string;
}

export interface SyllabusChapter {
  id: string;
  title: string;
  lecturesCount: number;
  dppsCount: number;
  notesCount: number;
  testsCount: number;
  topics: string[];
}

export interface SyllabusSubject {
  id: string;
  subject: string;
  totalHours: number;
  chapters: SyllabusChapter[];
}

export interface BatchUpdate {
  id: string;
  title: string;
  date: string;
  tag: string;
  body: string;
}

export interface DemoLecture {
  id: string;
  title: string;
  subject: string;
  educatorName: string;
  duration: string;
  durationMinutes: number;
  summary: string;
}

export interface BatchReview {
  id: string;
  studentName: string;
  cohort: string;
  rating: number;
  date: string;
  comment: string;
  educatorReply?: string;
}

export type SurfaceColor = 'sky' | 'royal' | 'black' | 'soft-cloud';

export interface Batch {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  featured: boolean;
  isNew?: boolean;
  surface?: SurfaceColor;
  stage: ExamStage;
  categoryTag: string;
  subject: string;
  language: BatchLanguage;
  mode: BatchMode;
  statusChip: string;
  targetBadge: string;
  startDate: string;
  validity: string;
  duration: string;
  price: number;
  mrp: number;
  discountPercent: number;
  rating: number;
  reviewsCount: number;
  enrolledCount: number;
  educatorId: string;
  educatorIds: string[];
  instituteName: string;
  image: string;
  thumbnail400: string;
  status: ApprovalStatus;
  refundPolicy: string;
  inclusions: {
    liveAndRecorded: boolean;
    classNotesPdf: boolean;
    dppsWithSolutions: boolean;
    prelimsMainsTests: boolean;
    doubtSupport24h: boolean;
    answerEvaluation: boolean;
    mentorConnect: boolean;
  };
  highlights: string[];
  weeklySchedule: {
    thisWeek: ScheduleRow[];
    nextWeek: ScheduleRow[];
  };
  syllabus: SyllabusSubject[];
  demoLectures: DemoLecture[];
  updates: BatchUpdate[];
  reviews: BatchReview[];
  faqs: { q: string; a: string }[];
  compareSpecs: {
    liveClasses: string;
    recordedArchive: string;
    tests: string;
    notes: string;
    mentorship: string;
    doubtSupport: string;
  };
}

export type MentorshipProgramType =
  | 'Prelims Strategy'
  | 'Mains Answer-Writing'
  | 'Optional Subject'
  | 'Interview / DAF Guidance'
  | '1-on-1 Daily Accountability';

export type MentorshipTier = 'Monthly' | 'Quarterly' | 'Until-exam';

export interface MentorSlot {
  id: string;
  dateLabel: string;
  timeLabel: string;
}

export interface Mentor {
  id: string;
  slug: string;
  name: string;
  role: string;
  surface?: SurfaceColor;
  programTypes: MentorshipProgramType[];
  languages: BatchLanguage[];
  optionalSubject: string;
  portrait: string;
  rating: number;
  menteesCount: number;
  experienceSummary: string;
  bio: string;
  achievements: string[];
  status: ApprovalStatus;
  pricing: Record<MentorshipTier, number>;
  availableSlots: MentorSlot[];
}

export interface Coupon {
  code: string;
  title: string;
  type: 'percent' | 'flat';
  value: number;
  maxDiscount?: number;
  minOrder: number;
  stageFilter?: ExamStage[];
  expired?: boolean;
  description: string;
  usageCount?: number;
  scope?: 'global' | 'educator';
}

export interface CheckoutAddon {
  id: string;
  title: string;
  description: string;
  price: number;
}

export interface CartItem {
  id: string;
  type: 'batch' | 'mentorship';
  itemId: string;
  title: string;
  subtitle: string;
  thumbnail: string;
  price: number;
  mrp: number;
  educatorOrMentorName: string;
  validity?: string;
  startDate?: string;
  stage?: ExamStage;
  tier?: MentorshipTier;
  slotId?: string;
  slotLabel?: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  studentName: string;
  studentPhone: string;
  items: CartItem[];
  addonIds: string[];
  addonsTotal: number;
  mrpTotal: number;
  batchDiscount: number;
  couponCode: string | null;
  couponDiscount: number;
  gstAmount: number;
  total: number;
  paymentMethod: 'UPI' | 'Card' | 'Netbanking' | 'Wallets' | 'EMI';
  status: 'Completed' | 'Pending' | 'Failed' | 'Refunded';
  failureReason?: string;
  refundStatus?: 'None' | 'Requested' | 'Refunded';
}

export interface BookedSession {
  id: string;
  mentorId: string;
  mentorName: string;
  mentorRole: string;
  programType: MentorshipProgramType;
  tier: MentorshipTier;
  slotId: string;
  slotLabel: string;
  bookedAt: string;
  sharedNotes?: string;
  goalTracker?: { id: string; label: string; done: boolean }[];
  feedbackRating?: number;
  feedbackComment?: string;
}

export interface StudyLecture {
  id: string;
  batchId: string;
  subject: string;
  chapterTitle: string;
  title: string;
  educator: string;
  duration: string;
  durationMinutes: number;
  dateLabel: string;
  timeLabel?: string;
  isToday?: boolean;
  hasNotesPdf: boolean;
  hasDpp: boolean;
  hasDppVideo: boolean;
  summaryPoints: string[];
}

export interface DoubtReply {
  id: string;
  author: string;
  role: 'Educator' | 'Student';
  text: string;
  createdAt: string;
}

export interface DoubtItem {
  id: string;
  batchId: string;
  batchTitle: string;
  subject: string;
  question: string;
  attachmentName?: string;
  status: 'Open' | 'Answered';
  createdAt: string;
  slaNote: string;
  answer?: string;
  answeredBy?: string;
  assignedTo?: string;
  upvotes?: number;
  replies?: DoubtReply[];
}

export interface PracticeTestQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  subject: string;
  difficulty?: 'Easy' | 'Moderate' | 'Hard';
}

export interface PracticeTest {
  id: string;
  batchId: string;
  title: string;
  subject: string;
  durationMinutes: number;
  totalMarks: number;
  questions: PracticeTestQuestion[];
}

export interface TestAttempt {
  testId: string;
  score: number;
  totalMarks: number;
  accuracyPercent: number;
  answers: Record<string, number>;
  completedAt: string;
  percentile?: number;
  rank?: number;
}

export interface PlannerTask {
  id: string;
  subject: string;
  kind: 'Lecture' | 'DPP' | 'Test' | 'Revision';
  title: string;
  durationMinutes: number;
  done: boolean;
}

export interface LectureNote {
  id: string;
  lectureId: string;
  timestamp: string;
  text: string;
  createdAt: string;
}

export interface AnswerSubmission {
  id: string;
  questionTitle: string;
  paper: string;
  wordLimit: number;
  answerText: string;
  attachmentName?: string;
  submittedAt: string;
  status: 'Pending Evaluation' | 'Evaluated';
  marks?: number;
  maxMarks: number;
  evaluatorComment?: string;
  modelAnswer: string;
}

export interface CurrentAffairItem {
  id: string;
  date: string;
  title: string;
  tags: string[];
  relevance: 'Prelims' | 'Mains' | 'Prelims + Mains';
  summary: string;
  quizQuestion: PracticeTestQuestion;
}

export interface SupportTicket {
  id: string;
  userName: string;
  role: DemoRole;
  subject: string;
  category: 'Payment' | 'Batch Access' | 'Mentorship' | 'Technical';
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
  reply?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  targetRole: DemoRole | 'all';
  linkTo?: string;
}

export interface EducatorApplication {
  id: string;
  instituteName: string;
  applicantName: string;
  email: string;
  phone: string;
  subjects: string[];
  kycDocName: string;
  bankLast4: string;
  status: 'pending' | 'approved' | 'changes_requested';
  reviewNote?: string;
  submittedAt: string;
}

export interface ContentLibraryItem {
  id: string;
  title: string;
  folder: string;
  kind: 'Video' | 'PDF Notes' | 'DPP Sheet';
  sizeLabel: string;
  status: 'Ready' | 'Processing';
  version: string;
  uploadedAt: string;
}

export interface PayoutRecord {
  id: string;
  educatorName: string;
  institute: string;
  period: string;
  grossAmount: number;
  commissionAmount: number;
  netAmount: number;
  status: 'Pending' | 'Processed' | 'On Hold';
  utr?: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  role: DemoRole;
  action: string;
  target: string;
  timestamp: string;
}

export interface CmsConfig {
  heroHeadline: string;
  heroSubheadline: string;
  offerTickerItems: string[];
  maintenanceMode: boolean;
  platformCommissionPercent: number;
  gstPercent: number;
}

export interface Testimonial {
  id: string;
  quote: string;
  studentName: string;
  cohort: string;
  program: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  author: string;
  coverImage: string;
  content: string[];
}

export interface CounsellorRequest {
  id: string;
  name: string;
  phone: string;
  preferredTime: string;
  batchTitle?: string;
  createdAt: string;
}
