import educatorsData from './educators.json';
import batchesData from './batches.json';
import mentorsData from './mentors.json';
import contentData from './content.json';
import ordersData from './orders.json';
import studyData from './study.json';
import extraData from './extraData.json';
import type {
  Batch,
  BlogPost,
  CheckoutAddon,
  ContentLibraryItem,
  Coupon,
  CurrentAffairItem,
  DoubtItem,
  Educator,
  EducatorApplication,
  Mentor,
  OrderRecord,
  PayoutRecord,
  PracticeTest,
  StudyLecture,
  SupportTicket,
  Testimonial,
} from '../types';

export const initialEducators = educatorsData as Educator[];
export const initialBatches = batchesData as Batch[];
export const initialMentors = mentorsData as Mentor[];
export const initialOrders = ordersData as OrderRecord[];

export const siteContent = contentData as {
  trustStrip: {
    label: string;
    institutes: { id: string; name: string; subtitle: string }[];
  };
  benefits: { id: string; title: string; description: string }[];
  testimonials: Testimonial[];
  blogPosts: BlogPost[];
  coupons: Coupon[];
  checkoutAddons: CheckoutAddon[];
  homeFaqs: { q: string; a: string }[];
  pricingPlans: {
    id: string;
    name: string;
    tagline: string;
    monthlyPrice: number;
    yearlyPrice: number;
    features: string[];
    ctaLabel: string;
    targetRoute: string;
  }[];
};

export const initialStudyData = studyData as {
  lectures: StudyLecture[];
  tests: PracticeTest[];
  doubts: DoubtItem[];
};

export const initialExtraData = extraData as {
  currentAffairs: CurrentAffairItem[];
  answerPrompts: {
    id: string;
    questionTitle: string;
    paper: string;
    wordLimit: number;
    modelAnswer: string;
  }[];
  educatorApplications: EducatorApplication[];
  contentLibrary: ContentLibraryItem[];
  payouts: PayoutRecord[];
  supportTickets: SupportTicket[];
  studentsDirectory: {
    id: string;
    name: string;
    phone: string;
    attemptYear: string;
    batchesCount: number;
    avgScorePercent: number;
    status: 'Active' | 'Blocked';
  }[];
};
