-- ============================================================================
-- Yukti IAS — Auto-generated Seed Data (from src/data/*.json)
-- Regenerate via: node scripts/generate-supabase-seed.mjs
-- ============================================================================

begin;

-- 1. CMS Settings
insert into public.cms_settings (id, hero_headline, hero_subheadline, offer_ticker_items, maintenance_mode, allow_demo_checkout, platform_commission_percent, gst_percent, home_faqs)
values (
  1,
  'Prepare for UPSC with mentors who have walked the path',
  'Structured subject batches from independent educator collectives, paired with a separate 1-on-1 mentorship track.',
  array['Use YUKTI10 at checkout', 'Save ₹500 with FIRST500', 'MAINS15 for Mains & Optionals']::text[],
  false,
  true,
  15,
  18,
  '[{"q":"How is Yukti IAS different from single-coaching portals?","a":"Yukti IAS is a multi-educator marketplace. Instead of locking you into one institute, you can compare structured batches across independent UPSC educators and book 1-on-1 mentorship separately."},{"q":"Are batches live, recorded, or both?","a":"Most cohorts run in Live + Recorded mode so you can attend scheduled sessions and revisit indexed recordings with downloadable PDFs anytime during your validity period."},{"q":"Why is Mentorship a separate section from Batches?","a":"Batches teach the syllabus at scale; Mentorship provides personal study calibration, daily accountability, answer-copy feedback, and DAF guidance tailored to your attempt."},{"q":"What is the refund policy on Yukti IAS?","a":"Each educator sets a clear refund window (typically 5 to 14 days depending on classes watched or material dispatched). The exact policy is displayed on every batch page before checkout."},{"q":"Is the data and payment flow on this site live?","a":"This is an interactive frontend prototype with fictional demo educators, batches, coupons, and simulated UPI/Card/Netbanking checkout so you can test the full learner, educator, and admin workflows."}]'::jsonb
)
on conflict (id) do update set
  hero_headline = excluded.hero_headline,
  hero_subheadline = excluded.hero_subheadline,
  offer_ticker_items = excluded.offer_ticker_items,
  home_faqs = excluded.home_faqs;

-- 2. Educators
insert into public.educators (id, name, institute, title, bio, avatar, portrait, rating, students_count, experience_years, specialties, refund_policy_default, status, commission_percent)
values ('edu-arjun', 'Arjun Deshmukh', 'Samhita Prep', 'Lead Polity & Governance Faculty (Demo)', 'Fictional demo faculty profile. Former university lecturer in Constitutional Law with 9 years guiding civil services aspirants through GS Paper II and Integrated Foundation cohorts.', '/images/educators/arjun-deshmukh.webp', '/images/educators/arjun-deshmukh.webp', 4.9, 14200, 9, array['Indian Polity', 'Governance', 'International Relations']::text[], '7-day full refund if fewer than 3 live/recorded classes are watched.', 'approved', 15)
on conflict (id) do update set
  name = excluded.name, institute = excluded.institute, title = excluded.title, bio = excluded.bio,
  avatar = excluded.avatar, portrait = excluded.portrait, rating = excluded.rating,
  students_count = excluded.students_count, experience_years = excluded.experience_years,
  specialties = excluded.specialties, refund_policy_default = excluded.refund_policy_default, status = excluded.status;
insert into public.educators (id, name, institute, title, bio, avatar, portrait, rating, students_count, experience_years, specialties, refund_policy_default, status, commission_percent)
values ('edu-meera', 'Meera Subramanian', 'Aarohan Collective', 'History & Heritage Educator (Demo)', 'Fictional demo faculty profile. Specializes in map-based chronology for Modern Indian History, Art & Culture, and PSIR answer structure.', '/images/educators/meera-subramanian.webp', '/images/educators/meera-subramanian.webp', 4.8, 11850, 8, array['Modern History', 'Art & Culture', 'PSIR Optional']::text[], '7-day full refund before printed material dispatch.', 'approved', 15)
on conflict (id) do update set
  name = excluded.name, institute = excluded.institute, title = excluded.title, bio = excluded.bio,
  avatar = excluded.avatar, portrait = excluded.portrait, rating = excluded.rating,
  students_count = excluded.students_count, experience_years = excluded.experience_years,
  specialties = excluded.specialties, refund_policy_default = excluded.refund_policy_default, status = excluded.status;
insert into public.educators (id, name, institute, title, bio, avatar, portrait, rating, students_count, experience_years, specialties, refund_policy_default, status, commission_percent)
values ('edu-vikram', 'Vikramaditya Joshi', 'Bodhi Civil Labs', 'Indian Economy & Prelims Lead (Demo)', 'Fictional demo faculty profile. Breaks down monetary policy, Union Budget analysis, and agricultural economics for Prelims and GS Paper III.', '/images/educators/vikramaditya-joshi.webp', '/images/educators/vikramaditya-joshi.webp', 4.9, 9640, 11, array['Indian Economy', 'Budget & Survey', 'Prelims PYQ Logic']::text[], '10-day pro-rata refund window from batch start date.', 'approved', 15)
on conflict (id) do update set
  name = excluded.name, institute = excluded.institute, title = excluded.title, bio = excluded.bio,
  avatar = excluded.avatar, portrait = excluded.portrait, rating = excluded.rating,
  students_count = excluded.students_count, experience_years = excluded.experience_years,
  specialties = excluded.specialties, refund_policy_default = excluded.refund_policy_default, status = excluded.status;
insert into public.educators (id, name, institute, title, bio, avatar, portrait, rating, students_count, experience_years, specialties, refund_policy_default, status, commission_percent)
values ('edu-ananya', 'Ananya Kulkarni', 'Manthan Vidyapeeth', 'Geography & Ecology Educator (Demo)', 'Fictional demo faculty profile. Focuses on map-based Prelims recall, climatology fundamentals, and environmental legislation updates.', '/images/educators/ananya-kulkarni.webp', '/images/educators/ananya-kulkarni.webp', 4.8, 8900, 7, array['Geography', 'Environment & Ecology', 'Disaster Management']::text[], '7-day full refund if under 2 classes completed.', 'approved', 15)
on conflict (id) do update set
  name = excluded.name, institute = excluded.institute, title = excluded.title, bio = excluded.bio,
  avatar = excluded.avatar, portrait = excluded.portrait, rating = excluded.rating,
  students_count = excluded.students_count, experience_years = excluded.experience_years,
  specialties = excluded.specialties, refund_policy_default = excluded.refund_policy_default, status = excluded.status;
insert into public.educators (id, name, institute, title, bio, avatar, portrait, rating, students_count, experience_years, specialties, refund_policy_default, status, commission_percent)
values ('edu-rohan', 'Rohan Chatterjee', 'Samhita Prep', 'CSAT & Analytical Logic Coach (Demo)', 'Fictional demo faculty profile. Designs structured problem-solving frameworks for CSAT comprehension, numeracy, and data interpretation.', '/images/educators/rohan-chatterjee.webp', '/images/educators/rohan-chatterjee.webp', 4.7, 12400, 6, array['CSAT Paper II', 'Reading Comprehension', 'Logical Reasoning']::text[], '5-day full refund if under 2 sessions watched.', 'approved', 15)
on conflict (id) do update set
  name = excluded.name, institute = excluded.institute, title = excluded.title, bio = excluded.bio,
  avatar = excluded.avatar, portrait = excluded.portrait, rating = excluded.rating,
  students_count = excluded.students_count, experience_years = excluded.experience_years,
  specialties = excluded.specialties, refund_policy_default = excluded.refund_policy_default, status = excluded.status;
insert into public.educators (id, name, institute, title, bio, avatar, portrait, rating, students_count, experience_years, specialties, refund_policy_default, status, commission_percent)
values ('edu-kavita', 'Kavita Nambiar', 'Aarohan Collective', 'Ethics, Essay & Sociology Faculty (Demo)', 'Fictional demo faculty profile. Known for structured GS Paper IV case-study deconstruction and daily timed answer-writing workshops.', '/images/educators/kavita-nambiar.webp', '/images/educators/kavita-nambiar.webp', 4.9, 10300, 10, array['GS-IV Ethics', 'Essay Paper', 'Sociology Optional']::text[], '14-day refund before first evaluated Mains copy submission.', 'approved', 15)
on conflict (id) do update set
  name = excluded.name, institute = excluded.institute, title = excluded.title, bio = excluded.bio,
  avatar = excluded.avatar, portrait = excluded.portrait, rating = excluded.rating,
  students_count = excluded.students_count, experience_years = excluded.experience_years,
  specialties = excluded.specialties, refund_policy_default = excluded.refund_policy_default, status = excluded.status;

-- 3. Batches & Reviews
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-prarambh-2027', 'yukti-prarambh-foundation-2027', 'Yukti Prarambh Foundation 2027', 'Complete Prelims + Mains GS I–IV, CSAT bridge, and NCERT foundation in one structured cohort.',
  true, true, 'sky', 'Foundation',
  'Foundation', 'General Studies Complete', 'Hindi+English', 'Live + Recorded',
  'Starts 12 Jan', 'UPSC 2027', '12 Jan 2027', 'Till Mains 2027', '320h Live + VOD',
  7999, 19999, 60, 4.9, 642, 5420,
  'edu-arjun', array['edu-arjun', 'edu-vikram', 'edu-meera', 'edu-ananya']::text[], 'Samhita Prep', '/images/batches/yukti-prarambh-foundation-2027.webp', '/images/batches/yukti-prarambh-foundation-2027-400.webp',
  'approved', '7-day 100% refund if fewer than 3 live or recorded classes are watched.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":true,"mentorConnect":true}'::jsonb, array['Live classes Mon–Sat with indexed VOD archive within 2 hours', 'Daily 15-question Prelims DPP with step-by-step solutions', 'Weekly Mains answer evaluation with rubric annotations', 'Includes Prelims + Mains Test Series access']::text[], '{"thisWeek":[{"date":"Mon, 12 Jan","time":"08:00 AM – 10:00 AM","subject":"Indian Polity","topic":"Historical Background & Making of Constitution","educator":"Arjun Deshmukh"},{"date":"Tue, 13 Jan","time":"08:00 AM – 10:00 AM","subject":"Indian Polity","topic":"Preamble Keywords & Basic Structure","educator":"Arjun Deshmukh"},{"date":"Thu, 15 Jan","time":"06:30 PM – 08:30 PM","subject":"Indian Economy","topic":"RBI Liquidity Tools & Inflation Targeting","educator":"Vikramaditya Joshi"},{"date":"Sat, 17 Jan","time":"10:00 AM – 12:00 PM","subject":"Geography","topic":"Monsoon Mechanism & Himalayan Drainage","educator":"Ananya Kulkarni"}],"nextWeek":[{"date":"Mon, 19 Jan","time":"08:00 AM – 10:00 AM","subject":"Indian Polity","topic":"Fundamental Rights (Articles 12–35)","educator":"Arjun Deshmukh"},{"date":"Wed, 21 Jan","time":"08:00 AM – 10:00 AM","subject":"Modern History","topic":"1857 to 1915 Reform Movements","educator":"Meera Subramanian"},{"date":"Fri, 23 Jan","time":"06:30 PM – 08:30 PM","subject":"Indian Economy","topic":"Union Budget & Fiscal Deficit Arithmetic","educator":"Vikramaditya Joshi"}]}'::jsonb,
  '[{"id":"syl-pol","subject":"Indian Polity & Governance (GS II)","totalHours":82,"chapters":[{"id":"ch-pol-1","title":"Constitutional Framework & Preamble","lecturesCount":8,"dppsCount":8,"notesCount":8,"testsCount":2,"topics":["Making of Constitution","Salient Features","Preamble & Basic Structure"]},{"id":"ch-pol-2","title":"Rights, DPSP & Fundamental Duties","lecturesCount":12,"dppsCount":12,"notesCount":12,"testsCount":2,"topics":["Articles 12–35","Directive Principles","Constitutional Amendments"]},{"id":"ch-pol-3","title":"Parliament, Executive & Federalism","lecturesCount":14,"dppsCount":14,"notesCount":14,"testsCount":3,"topics":["Parliamentary Committees","Centre-State Relations","Supreme Court & Judicial Review"]}]},{"id":"syl-eco","subject":"Indian Economy & Development (GS III)","totalHours":74,"chapters":[{"id":"ch-eco-1","title":"Monetary Policy & Banking","lecturesCount":10,"dppsCount":10,"notesCount":10,"testsCount":2,"topics":["RBI LAF Corridor","Inflation Indices","Banking Reforms & NPAs"]},{"id":"ch-eco-2","title":"Fiscal Policy, Budget & External Sector","lecturesCount":12,"dppsCount":12,"notesCount":12,"testsCount":2,"topics":["FRBM & Debt Path","BoP & Exchange Rate","WTO & Trade Agreements"]}]},{"id":"syl-his","subject":"Modern History & Culture (GS I)","totalHours":68,"chapters":[{"id":"ch-his-1","title":"1857 to 1947 Freedom Struggle","lecturesCount":16,"dppsCount":16,"notesCount":16,"testsCount":3,"topics":["Socio-Religious Reforms","Gandhian Mass Movements","Constitutional Negotiations"]}]}]'::jsonb, '[{"id":"demo-prarambh-1","title":"How to decode Constitutional Amendments for Prelims & GS-II","subject":"Indian Polity","educatorName":"Arjun Deshmukh","duration":"42m","durationMinutes":42,"summary":"Covers Article 368 procedures, basic structure milestones, and 6 PYQ patterns."},{"id":"demo-prarambh-2","title":"Reading RBI Monetary Policy Statements without jargon","subject":"Indian Economy","educatorName":"Vikramaditya Joshi","duration":"35m","durationMinutes":35,"summary":"Walkthrough of SDF, Repo, CRR, and how Prelims frames multi-statement traps."}]'::jsonb, '[{"id":"upd-1","title":"Orientation & NCERT Bridge Timetable Released","date":"16 Dec 2026","tag":"Batch update","body":"Download the first 4 weeks'' NCERT reading list inside your Study dashboard once enrolled."},{"id":"upd-2","title":"Prelims + Mains Test Calendar Live","date":"11 Dec 2026","tag":"Test schedule","body":"24 sectional Prelims tests and 16 Mains answer-writing tests scheduled through May 2027."}]'::jsonb, '[{"q":"Who is this batch for?","a":"First-time and second-attempt UPSC 2027 aspirants who want complete GS I–IV + Prelims + Mains coverage from NCERT basics up to exam level."},{"q":"Are classes live or recorded?","a":"Classes run live Mon–Sat with full HD recorded backups indexed chapter-wise within 2 hours."},{"q":"Where will classes happen?","a":"All live classes, recordings, DPPs, and tests run inside the Yukti IAS Study Area (/study) on desktop and mobile web."},{"q":"Where do I get class notes?","a":"Each lecture row includes a downloadable annotated Class Notes PDF and a printable DPP solution sheet."},{"q":"How do I ask doubts?","a":"Use the Ask Doubt panel inside the video player or visit Study > Doubts. Subject faculty respond within 24 hours."},{"q":"What is the refund policy?","a":"Samhita Prep offers a 7-day 100% refund if fewer than 3 live or recorded classes have been watched."},{"q":"Who do I contact for batch support?","a":"Reach our academic counsellors via the Talk to a counsellor modal or email support@yukti-ias.example."}]'::jsonb, '{"liveClasses":"320h Live Mon–Sat","recordedArchive":"Included till Mains 2027","tests":"24 Prelims + 16 Mains tests","notes":"Bilingual PDFs + Daily DPPs","mentorship":"Monthly group mentor connect","doubtSupport":"24h faculty doubt board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-1', 'batch-prarambh-2027', 'Anirudh K. (Demo)', 'Prarambh 2026', 5, 'The Hindi+English bilingual slides made Laxmikanth and Economic Survey transitions seamless.', null, 'Nov 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-2', 'batch-prarambh-2027', 'Shreya M. (Demo)', 'Prarambh 2026', 5, 'Daily DPPs take 20 minutes after class and actually catch subtle misconceptions early.', null, 'Oct 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-prelims-sureshot', 'yukti-prelims-sureshot-2027', 'Yukti Prelims Sureshot 2027', 'High-yield Prelims crash cohort built around 15 years of UPSC PYQ patterns and elimination logic.',
  true, false, 'royal', 'Prelims',
  'Prelims crash', 'Prelims GS I Integrated', 'English', 'Live + Recorded',
  'Live', 'Prelims 2027', '20 Jan 2027', 'Till Prelims 2027', '140h Live',
  2999, 6999, 57, 4.8, 418, 3890,
  'edu-vikram', array['edu-vikram', 'edu-ananya', 'edu-arjun']::text[], 'Bodhi Civil Labs', '/images/batches/yukti-prelims-sureshot-2027.webp', '/images/batches/yukti-prelims-sureshot-2027-400.webp',
  'approved', '10-day pro-rata refund window from batch start date.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":false,"mentorConnect":true}'::jsonb, array['Theme-by-theme dissection of 2013–2026 UPSC Prelims PYQs', 'Live Budget, Economic Survey & Species Mapping workshops', '30 sectional & full-length OMR mock tests with analytics', 'Option-pair & assertion-reasoning accuracy workshops']::text[], '{"thisWeek":[{"date":"Mon, 20 Jan","time":"06:30 PM – 08:30 PM","subject":"Indian Economy","topic":"15-Year PYQ Patterns in Banking & External Sector","educator":"Vikramaditya Joshi"},{"date":"Wed, 22 Jan","time":"06:30 PM – 08:30 PM","subject":"Environment","topic":"National Parks, Tiger Reserves & Biosphere Grids","educator":"Ananya Kulkarni"},{"date":"Fri, 24 Jan","time":"06:30 PM – 08:30 PM","subject":"Indian Polity","topic":"Parliamentary Privileges & Constitutional Bodies","educator":"Arjun Deshmukh"}],"nextWeek":[{"date":"Mon, 27 Jan","time":"06:30 PM – 08:30 PM","subject":"Indian Economy","topic":"Inflation, Subsidies & Agri-Market Reforms","educator":"Vikramaditya Joshi"},{"date":"Wed, 29 Jan","time":"06:30 PM – 08:30 PM","subject":"Science & Tech","topic":"Biotech, Space Missions & AI Governance","educator":"Ananya Kulkarni"}]}'::jsonb,
  '[{"id":"syl-pre-1","subject":"High-Yield Polity & Economy","totalHours":54,"chapters":[{"id":"ch-pre-1","title":"Constitutional Bodies & Judiciary","lecturesCount":9,"dppsCount":9,"notesCount":9,"testsCount":4,"topics":["CAG, ECI, Finance Commission","Writ Jurisdiction","Anti-Defection Law"]},{"id":"ch-pre-2","title":"Macro indicators & Banking","lecturesCount":10,"dppsCount":10,"notesCount":10,"testsCount":4,"topics":["CPI/WPI","Basel Norms","External Debt"]}]},{"id":"syl-pre-2","subject":"Environment, Mapping & Science","totalHours":46,"chapters":[{"id":"ch-pre-3","title":"Protected Areas & Treaties","lecturesCount":12,"dppsCount":12,"notesCount":12,"testsCount":5,"topics":["Ramsar Sites","CITES & CBD","Air Quality Index"]}]}]'::jsonb, '[{"id":"demo-pre-1","title":"Decoding ''How many of the above pairs'' Prelims questions","subject":"Prelims Strategy","educatorName":"Vikramaditya Joshi","duration":"36m","durationMinutes":36,"summary":"Systematic breakdown of multi-pair UPSC Prelims questions from 2023–2026."}]'::jsonb, '[{"id":"upd-pre-1","title":"30-Test Simulator Schedule Published","date":"14 Dec 2026","tag":"Test schedule","body":"18 sectional tests and 12 full-length Sunday mocks now visible in the Tests tab."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Aspirants who have done at least one GS reading and want focused Prelims 2027 revision, PYQ mastery, and mock calibration."},{"q":"Live or recorded?","a":"Live evening classes at 6:30 PM IST with instant recorded playback."},{"q":"Where will classes happen?","a":"Inside the Yukti IAS Study Area right after checkout."},{"q":"Where do I get notes?","a":"Crisp 10-page revision cheat-sheets are attached to every lecture."},{"q":"How do I ask doubts?","a":"Use the timestamped Doubt panel inside each class or the Study > Doubts hub."},{"q":"What is the refund policy?","a":"Bodhi Civil Labs provides a 10-day pro-rata refund window from the batch start date."},{"q":"Who do I contact?","a":"Use Talk to a counsellor on this page or the Contact page."}]'::jsonb, '{"liveClasses":"140h Live Crash","recordedArchive":"Included till Prelims 2027","tests":"30 Prelims mocks","notes":"Revision cheat-sheets + DPPs","mentorship":"Weekly strategy Q&A","doubtSupport":"24h faculty doubt board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-pre-1', 'batch-prelims-sureshot', 'Raghav N. (Demo)', 'Prelims 2026', 5, 'Eliminated silly negative-marking traps in Economy and Environment.', null, 'Oct 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-mains-lab', 'yukti-mains-answer-writing-lab', 'Yukti Mains Answer Writing Lab', 'Daily timed 10- & 15-marker answer writing across GS I–IV with 48-hour copy evaluation.',
  true, true, 'black', 'Mains',
  'Mains', 'GS I–IV & Essay', 'English', 'Live + Recorded',
  'Starts 25 Jan', 'Mains 2027', '25 Jan 2027', 'Till Mains 2027', '110h Live Workshops',
  4499, 9999, 55, 4.9, 295, 2140,
  'edu-kavita', array['edu-kavita', 'edu-arjun', 'edu-meera']::text[], 'Aarohan Collective', '/images/batches/yukti-mains-answer-writing-lab.webp', '/images/batches/yukti-mains-answer-writing-lab-400.webp',
  'approved', '14-day full refund before your first evaluated Mains script is submitted.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":true,"mentorConnect":true}'::jsonb, array['3 daily timed questions + 1 full GS sectional every Sunday', 'Line-by-line annotated PDF copy evaluation within 48 hours', 'Directive-word mastery: Critically Examine, Elucidate, Discuss', 'Micro-diagram, committee citation & data bank PDFs']::text[], '{"thisWeek":[{"date":"Mon, 25 Jan","time":"05:30 PM – 07:00 PM","subject":"GS II","topic":"Introductions & Constitutional Citations in 15-Markers","educator":"Arjun Deshmukh"},{"date":"Wed, 27 Jan","time":"05:30 PM – 07:00 PM","subject":"GS IV","topic":"Stakeholder Matrix for Ethics Case Studies","educator":"Kavita Nambiar"}],"nextWeek":[{"date":"Mon, 01 Feb","time":"05:30 PM – 07:00 PM","subject":"GS I","topic":"Integrating Maps & Timelines in History Answers","educator":"Meera Subramanian"},{"date":"Sun, 07 Feb","time":"09:30 AM – 12:30 PM","subject":"Full Mock","topic":"GS Paper II Sectional Test + Live Discussion","educator":"Kavita Nambiar"}]}'::jsonb,
  '[{"id":"syl-mains-1","subject":"GS I–III Structural Writing","totalHours":64,"chapters":[{"id":"ch-m-1","title":"Directive Words & Time Budgeting","lecturesCount":8,"dppsCount":12,"notesCount":8,"testsCount":4,"topics":["7-Minute 10-Marker","11-Minute 15-Marker","Sub-heading Framing"]}]},{"id":"syl-mains-2","subject":"GS IV Ethics & Philosophical Essays","totalHours":46,"chapters":[{"id":"ch-m-2","title":"Case Study Frameworks & Essay Flow","lecturesCount":10,"dppsCount":10,"notesCount":10,"testsCount":4,"topics":["Administrative Dilemmas","Ethical Thinkers","PESTLE Essay Structure"]}]}]'::jsonb, '[{"id":"demo-mains-1","title":"Turning a 3.5/10 GS-II answer into a 6/10 script live","subject":"Mains Writing","educatorName":"Kavita Nambiar","duration":"38m","durationMinutes":38,"summary":"Live red-pen walkthrough of two student copies on cooperative federalism."}]'::jsonb, '[{"id":"upd-mains-1","title":"48-Hour Evaluation Portal Ready","date":"15 Dec 2026","tag":"New batch update","body":"Upload scanned PDFs directly from your mobile camera inside the Tests tab."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Aspirants targeting Mains 2027 who want daily timed practice and personalized copy feedback."},{"q":"Live or recorded?","a":"Live answer-deconstruction workshops with full recorded archive."},{"q":"Where will classes happen?","a":"In the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Model answer briefs and value-addition PDFs unlock after every daily drill."},{"q":"How do I ask doubts?","a":"Comment directly on your evaluated answer copy or submit in Study > Doubts."},{"q":"What is the refund policy?","a":"Aarohan Collective provides a 14-day full refund prior to submitting your first evaluated script."},{"q":"Who do I contact?","a":"Use Talk to a counsellor or email support@yukti-ias.example."}]'::jsonb, '{"liveClasses":"110h Live Workshops","recordedArchive":"Included till Mains 2027","tests":"12 Full Mains mocks + Daily drills","notes":"Model answers + data banks","mentorship":"48h copy evaluation feedback","doubtSupport":"24h evaluator thread"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-m-1', 'batch-mains-lab', 'Ishita P. (Demo)', 'Mains Lab 2026', 5, 'The stopwatch drills got me completing 20 Mains questions within 3 hours.', null, 'Nov 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-csat-mastery', 'yukti-csat-mastery', 'Yukti CSAT Mastery', 'Structured Hindi-medium CSAT Paper II program covering numeracy, reasoning, and comprehension.',
  true, false, 'soft-cloud', 'CSAT',
  'CSAT', 'CSAT Paper II', 'Hindi', 'Live + Recorded',
  'Live', 'Prelims 2027', '18 Jan 2027', '12 Months', '75h Live + Drills',
  1499, 6999, 79, 4.8, 512, 6120,
  'edu-rohan', array['edu-rohan']::text[], 'Samhita Prep', '/images/batches/yukti-csat-mastery.webp', '/images/batches/yukti-csat-mastery-400.webp',
  'approved', '5-day 100% refund if under 2 classes are watched.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":false,"mentorConnect":false}'::jsonb, array['Hindi-medium explanations from zero-level arithmetic', 'Passage assumption & inference rules for Hindi comprehension', '1,200+ PYQ & practice questions with video solutions', '10 timed 2-hour CSAT qualifying simulators']::text[], '{"thisWeek":[{"date":"Mon, 18 Jan","time":"04:00 PM – 05:30 PM","subject":"CSAT Numeracy","topic":"Number System & Divisibility Rules (Hindi)","educator":"Rohan Chatterjee"},{"date":"Thu, 21 Jan","time":"04:00 PM – 05:30 PM","subject":"Comprehension","topic":"Inference vs Corollary in UPSC Passages","educator":"Rohan Chatterjee"}],"nextWeek":[{"date":"Mon, 25 Jan","time":"04:00 PM – 05:30 PM","subject":"Reasoning","topic":"Permutations, Data Sufficiency & Syllogisms","educator":"Rohan Chatterjee"}]}'::jsonb,
  '[{"id":"syl-csat-1","subject":"Quantitative Aptitude & Reasoning","totalHours":48,"chapters":[{"id":"ch-c-1","title":"Number System, Permutations & Ratio","lecturesCount":14,"dppsCount":14,"notesCount":14,"testsCount":5,"topics":["Remainders","P&C Counting","Percentage & DI"]}]},{"id":"syl-csat-2","subject":"Reading Comprehension (Hindi)","totalHours":27,"chapters":[{"id":"ch-c-2","title":"Assumptions, Crux & Logical Inference","lecturesCount":10,"dppsCount":10,"notesCount":10,"testsCount":5,"topics":["Author Tone","Statement Traps","Speed Reading"]}]}]'::jsonb, '[{"id":"demo-csat-1","title":"Solving 2024–2026 Number System traps without formulas","subject":"CSAT","educatorName":"Rohan Chatterjee","duration":"32m","durationMinutes":32,"summary":"Visual logic tricks for non-maths aspirants in Hindi."}]'::jsonb, '[{"id":"upd-csat-1","title":"Hindi Formula Sheet PDF Uploaded","date":"13 Dec 2026","tag":"Notes update","body":"Pocket formula and comprehension keyword booklet available under Lecture 1."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Hindi-medium and non-engineering aspirants looking to cross 85+ safely in CSAT Paper II."},{"q":"Live or recorded?","a":"Live classes with full recorded access for 12 months."},{"q":"Where will classes happen?","a":"On the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Hindi PDF handouts and DPP video solutions are attached to every lecture."},{"q":"How do I ask doubts?","a":"Post a screenshot of any CSAT question in Study > Doubts for 24h resolution."},{"q":"What is the refund policy?","a":"Samhita Prep offers a 5-day 100% refund if fewer than 2 classes are watched."},{"q":"Who do I contact?","a":"Use Talk to a counsellor or the Contact page."}]'::jsonb, '{"liveClasses":"75h Live Hindi","recordedArchive":"12 months unlimited","tests":"10 CSAT mocks","notes":"Hindi handouts + 1,200 DPPs","mentorship":"Group Q&A","doubtSupport":"24h math/RC doubt board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-c-1', 'batch-csat-mastery', 'Deepak S. (Demo)', 'CSAT 2026', 5, 'Cleared my fear of Number System and Permutation questions completely.', null, 'Nov 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-polity-governance', 'yukti-polity-and-governance', 'Yukti Polity and Governance', 'Complete GS Paper II Constitution, Parliament, Federalism, and Governance module with PYQs.',
  false, false, 'sky', 'GS',
  'GS2', 'Polity & Governance (GS2)', 'Hindi+English', 'Live + Recorded',
  'Starts 28 Jan', 'UPSC 2027', '28 Jan 2027', '12 Months', '70h Live',
  1999, 4999, 60, 4.9, 264, 2980,
  'edu-arjun', array['edu-arjun']::text[], 'Samhita Prep', '/images/batches/yukti-polity-and-governance.webp', '/images/batches/yukti-polity-and-governance-400.webp',
  'approved', '7-day 100% refund if under 3 classes watched.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":true,"mentorConnect":false}'::jsonb, array['Covers Laxmikanth + Bare Act articles + Supreme Court judgments', 'GS-II governance & social justice schemes integration', '8 sectional Prelims & Mains tests included']::text[], '{"thisWeek":[{"date":"Tue, 28 Jan","time":"07:00 PM – 09:00 PM","subject":"Polity","topic":"Federalism, GST Council & Governor''s Role","educator":"Arjun Deshmukh"}],"nextWeek":[{"date":"Tue, 04 Feb","time":"07:00 PM – 09:00 PM","subject":"Governance","topic":"Citizen Charters, RTI & E-Governance Models","educator":"Arjun Deshmukh"}]}'::jsonb,
  '[{"id":"syl-gs2-1","subject":"Constitution & Governance","totalHours":70,"chapters":[{"id":"ch-gs2-1","title":"Union & State Legislature + Executive","lecturesCount":14,"dppsCount":14,"notesCount":14,"testsCount":4,"topics":["Ordinances","Money Bills","Judicial Appointments"]},{"id":"ch-gs2-2","title":"Governance, Statutory Bodies & Welfare","lecturesCount":10,"dppsCount":10,"notesCount":10,"testsCount":4,"topics":["ARC II","SHGs & NGOs","NITI Aayog"]}]}]'::jsonb, '[{"id":"demo-gs2-1","title":"Article 356, Sarkaria & Punchhi Commissions for Mains","subject":"Polity","educatorName":"Arjun Deshmukh","duration":"34m","durationMinutes":34,"summary":"High-scoring Mains structure for Centre-State relations."}]'::jsonb, '[{"id":"upd-gs2-1","title":"2026 Supreme Court Digest Added","date":"10 Dec 2026","tag":"Notes update","body":"One-page summaries of key constitutional bench verdicts included."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Aspirants wanting complete GS2 Polity & Governance mastery in Hindi+English."},{"q":"Live or recorded?","a":"Live classes with 12-month recorded access."},{"q":"Where will classes happen?","a":"Inside the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Bilingual PDFs are attached to every lecture."},{"q":"How do I ask doubts?","a":"24-hour faculty doubt resolution inside Study > Doubts."},{"q":"What is the refund policy?","a":"7-day full refund if under 3 classes watched."},{"q":"Who do I contact?","a":"Use Talk to a counsellor on this page."}]'::jsonb, '{"liveClasses":"70h Live Bilingual","recordedArchive":"12 months","tests":"8 GS2 tests","notes":"Bare Act + Judgment PDFs","mentorship":"Q&A threads","doubtSupport":"24h faculty board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-gs2-1', 'batch-polity-governance', 'Megha D. (Demo)', 'GS2 Cohort', 5, 'Best blend of Prelims article precision and Mains analytical depth.', null, 'Oct 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-modern-history', 'yukti-modern-history-through-maps', 'Yukti Modern History through Maps', 'Chronological Modern Indian History & National Movement taught via historical maps and timelines.',
  false, false, 'royal', 'GS',
  'GS1', 'Modern History (GS1)', 'English', 'Recorded',
  'Recorded', 'Prelims + Mains', 'Instant Access', '12 Months', '52h HD Recorded',
  1799, 4999, 64, 4.8, 192, 2410,
  'edu-meera', array['edu-meera']::text[], 'Aarohan Collective', '/images/batches/yukti-modern-history-through-maps.webp', '/images/batches/yukti-modern-history-through-maps-400.webp',
  'approved', '7-day 100% refund before printed map atlas dispatch or 2+ classes watched.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":false,"mentorConnect":false}'::jsonb, array['Visual map-plotting of 1757–1947 events, sessions, and uprisings', 'Governor-General & Act comparative matrices', 'Includes 600 Modern History Prelims & Mains PYQs']::text[], '{"thisWeek":[{"date":"Self-paced","time":"Anytime","subject":"Modern History","topic":"Module 1: Advent of Europeans & Carnatic Maps","educator":"Meera Subramanian"}],"nextWeek":[{"date":"Self-paced","time":"Anytime","subject":"Modern History","topic":"Module 2: Tribal, Peasant & 1857 Centers","educator":"Meera Subramanian"}]}'::jsonb,
  '[{"id":"syl-his-mod","subject":"Modern Indian History","totalHours":52,"chapters":[{"id":"ch-hm-1","title":"1757–1857 Expansion & Resistance","lecturesCount":12,"dppsCount":12,"notesCount":12,"testsCount":3,"topics":["Subsidiary Alliance","Land Revenue Systems","1857 Map Grid"]},{"id":"ch-hm-2","title":"1885–1947 National Movement","lecturesCount":16,"dppsCount":16,"notesCount":16,"testsCount":3,"topics":["Swadeshi","Non-Cooperation & Civil Disobedience","Subhas Chandra Bose & INA"]}]}]'::jsonb, '[{"id":"demo-his-1","title":"Mapping Congress Sessions & Revolutionary Centers (1885–1939)","subject":"Modern History","educatorName":"Meera Subramanian","duration":"29m","durationMinutes":29,"summary":"How spatial mapping prevents chronology confusion in Prelims."}]'::jsonb, '[{"id":"upd-his-1","title":"All 28 HD Map Lectures Unlocked","date":"05 Dec 2026","tag":"Recorded","body":"Watch at your own pace with speed controls and offline PDF atlases."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Aspirants who struggle to retain Modern History dates, Congress sessions, and personality contributions."},{"q":"Live or recorded?","a":"Self-paced HD recorded batch with weekly live doubt check-ins."},{"q":"Where will classes happen?","a":"Inside the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Downloadable visual map atlases and timeline PDFs under each lecture."},{"q":"How do I ask doubts?","a":"Submit anytime in Study > Doubts."},{"q":"What is the refund policy?","a":"7-day full refund if fewer than 2 classes are watched."},{"q":"Who do I contact?","a":"Use Talk to a counsellor or the Contact page."}]'::jsonb, '{"liveClasses":"Self-paced Recorded","recordedArchive":"12 months instant access","tests":"6 History tests","notes":"Map Atlases + Timeline PDFs","mentorship":"Weekly live Q&A","doubtSupport":"24h doubt board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-his-1', 'batch-modern-history', 'Tanvi R. (Demo)', 'History Maps', 5, 'Finally remembered every land revenue system and tribal revolt without rote memorization.', null, 'Nov 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-economy-simplified', 'yukti-economy-simplified', 'Yukti Economy Simplified', 'Hindi-medium Indian Economy covering macro fundamentals, Budget, Economic Survey & GS3.',
  false, false, 'black', 'GS',
  'GS3', 'Indian Economy (GS3)', 'Hindi', 'Live + Recorded',
  'Starts 02 Feb', 'UPSC 2027', '02 Feb 2027', '12 Months', '65h Live',
  1999, 4999, 60, 4.9, 238, 2740,
  'edu-vikram', array['edu-vikram']::text[], 'Bodhi Civil Labs', '/images/batches/yukti-economy-simplified.webp', '/images/batches/yukti-economy-simplified-400.webp',
  'approved', '10-day pro-rata refund window from batch start date.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":true,"mentorConnect":false}'::jsonb, array['Concept-first Hindi terminology paired with English UPSC terms', 'Live Union Budget 2027 & Economic Survey line-by-line decoding', 'Agriculture, MSP, Infrastructure & Inclusive Growth for GS3']::text[], '{"thisWeek":[{"date":"Tue, 02 Feb","time":"05:00 PM – 07:00 PM","subject":"Economy","topic":"National Income Accounting (GDP, GNP, GVA)","educator":"Vikramaditya Joshi"}],"nextWeek":[{"date":"Tue, 09 Feb","time":"05:00 PM – 07:00 PM","subject":"Economy","topic":"RBI Monetary Policy & Digital Rupee","educator":"Vikramaditya Joshi"}]}'::jsonb,
  '[{"id":"syl-eco-s","subject":"Indian Economy (Hindi)","totalHours":65,"chapters":[{"id":"ch-es-1","title":"Macroeconomics, Money & Banking","lecturesCount":14,"dppsCount":14,"notesCount":14,"testsCount":3,"topics":["GDP Deflator","Repo/SDF","NBFCs & Bond Markets"]},{"id":"ch-es-2","title":"Budget, Agriculture & External Sector","lecturesCount":12,"dppsCount":12,"notesCount":12,"testsCount":3,"topics":["Capital vs Revenue","Food Processing","WTO Amber Box"]}]}]'::jsonb, '[{"id":"demo-eco-1","title":"GDP vs GVA and Inflation Indexing explained simply (Hindi)","subject":"Economy","educatorName":"Vikramaditya Joshi","duration":"31m","durationMinutes":31,"summary":"Clear Hindi visual graphs for Prelims macro concepts."}]'::jsonb, '[{"id":"upd-eco-1","title":"Budget 2027 Special Sessions Included","date":"12 Dec 2026","tag":"Batch update","body":"3 bonus live sessions immediately after Union Budget presentation."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Hindi-medium UPSC aspirants building conceptual mastery in Prelims & GS3 Economy."},{"q":"Live or recorded?","a":"Live classes + 12-month recorded access."},{"q":"Where will classes happen?","a":"Inside the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Downloadable Hindi PDFs with bilingual key terms."},{"q":"How do I ask doubts?","a":"24-hour doubt support in Study > Doubts."},{"q":"What is the refund policy?","a":"Bodhi Civil Labs offers a 10-day pro-rata refund window."},{"q":"Who do I contact?","a":"Use Talk to a counsellor on this page."}]'::jsonb, '{"liveClasses":"65h Live Hindi","recordedArchive":"12 months","tests":"6 Economy tests","notes":"Hindi + bilingual glossary PDFs","mentorship":"Budget clinic Q&A","doubtSupport":"24h faculty board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-eco-1', 'batch-economy-simplified', 'Vikas Y. (Demo)', 'Economy Hindi', 5, 'Having both Hindi explanations and standard English glossary terms solved my translation confusion.', null, 'Nov 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-geo-env', 'yukti-geography-and-environment', 'Yukti Geography and Environment', 'Integrated GS1 Physical/Indian Geography and GS3 Environment, Ecology & Climate Governance.',
  false, false, 'soft-cloud', 'GS',
  'GS1/GS3', 'Geography & Environment', 'Hindi+English', 'Live + Recorded',
  'Live', 'UPSC 2027', '16 Jan 2027', '12 Months', '80h Live',
  2299, 5499, 58, 4.8, 215, 2310,
  'edu-ananya', array['edu-ananya']::text[], 'Manthan Vidyapeeth', '/images/batches/yukti-geography-and-environment.webp', '/images/batches/yukti-geography-and-environment-400.webp',
  'approved', '7-day 100% refund if fewer than 2 classes are watched.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":true,"mentorConnect":false}'::jsonb, array['Climatology, Oceanography & Indian Monsoon diagrams', 'Complete Wildlife Act, EPA, Ramsar & COP updates', 'World & India Places-in-News atlas drills every Saturday']::text[], '{"thisWeek":[{"date":"Wed, 16 Jan","time":"07:00 PM – 09:00 PM","subject":"Geography","topic":"Plate Tectonics, Earthquakes & Indian Physiography","educator":"Ananya Kulkarni"}],"nextWeek":[{"date":"Wed, 23 Jan","time":"07:00 PM – 09:00 PM","subject":"Environment","topic":"Biodiversity Hotspots, IUCN & Protected Areas","educator":"Ananya Kulkarni"}]}'::jsonb,
  '[{"id":"syl-geo-1","subject":"Physical & Indian Geography (GS1)","totalHours":44,"chapters":[{"id":"ch-g-1","title":"Geomorphology, Climatology & Monsoon","lecturesCount":14,"dppsCount":14,"notesCount":14,"testsCount":3,"topics":["Jet Streams","ENSO & IOD","Soils & Drainage"]}]},{"id":"syl-env-1","subject":"Environment & Ecology (GS3)","totalHours":36,"chapters":[{"id":"ch-e-1","title":"Acts, Conventions & Climate Treaties","lecturesCount":12,"dppsCount":12,"notesCount":12,"testsCount":3,"topics":["UNFCCC & Loss/Damage","Biodiversity Act","EIA"]}]}]'::jsonb, '[{"id":"demo-geo-1","title":"Connecting Indian Ocean Dipole & El Nino to Prelims questions","subject":"Geography","educatorName":"Ananya Kulkarni","duration":"33m","durationMinutes":33,"summary":"Diagrammatic walkthrough of pressure belts and monsoon shifts."}]'::jsonb, '[{"id":"upd-geo-1","title":"2026–27 Species & Ramsar Tracker Live","date":"11 Dec 2026","tag":"Notes update","body":"Printable species flashcard deck added for Prelims 2027."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Aspirants looking to unify GS1 Geography and GS3 Environment with map recall."},{"q":"Live or recorded?","a":"Live classes with 12-month recorded backups."},{"q":"Where will classes happen?","a":"Inside the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Diagram-rich bilingual PDFs under each lecture."},{"q":"How do I ask doubts?","a":"24-hour faculty response in Study > Doubts."},{"q":"What is the refund policy?","a":"Manthan Vidyapeeth offers a 7-day full refund if under 2 classes are watched."},{"q":"Who do I contact?","a":"Use Talk to a counsellor on this page."}]'::jsonb, '{"liveClasses":"80h Live Bilingual","recordedArchive":"12 months","tests":"6 Sectional tests","notes":"Atlas PDFs + Species decks","mentorship":"Weekly map clinics","doubtSupport":"24h doubt board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-geo-1', 'batch-geo-env', 'Karan B. (Demo)', 'Geo-Env 2026', 5, 'The map-based species notes saved me hours of scattered compilation.', null, 'Oct 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-ethics-cases', 'yukti-ethics-case-studies', 'Yukti Ethics Case Studies', 'GS Paper IV theory, thinker quotes, and 40+ administrative dilemma case studies with evaluation.',
  false, false, 'sky', 'Mains',
  'GS4', 'Ethics, Integrity & Aptitude (GS4)', 'English', 'Live + Recorded',
  'Starts 05 Feb', 'Mains 2027', '05 Feb 2027', 'Till Mains 2027', '48h Live',
  1499, 3999, 63, 4.9, 184, 1950,
  'edu-kavita', array['edu-kavita']::text[], 'Aarohan Collective', '/images/batches/yukti-ethics-case-studies.webp', '/images/batches/yukti-ethics-case-studies-400.webp',
  'approved', '14-day full refund before first case-study evaluation submission.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":true,"mentorConnect":false}'::jsonb, array['40 administrative, corporate & environmental case studies solved live', 'Stakeholder, Virtue-Deontology-Consequentialism decision templates', '4 evaluated GS-IV Mains mock tests']::text[], '{"thisWeek":[{"date":"Thu, 05 Feb","time":"06:00 PM – 08:00 PM","subject":"GS IV Section B","topic":"Resolving Whistleblower & Disaster Relief Dilemmas","educator":"Kavita Nambiar"}],"nextWeek":[{"date":"Thu, 12 Feb","time":"06:00 PM – 08:00 PM","subject":"GS IV Section A","topic":"Emotional Intelligence & Foundational Civil Service Values","educator":"Kavita Nambiar"}]}'::jsonb,
  '[{"id":"syl-gs4-1","subject":"GS Paper IV Ethics","totalHours":48,"chapters":[{"id":"ch-eth-1","title":"Section A: Thinkers, Attitude & Probity","lecturesCount":10,"dppsCount":10,"notesCount":10,"testsCount":2,"topics":["Foundational Values","Moral Thinkers","Citizen''s Charter"]},{"id":"ch-eth-2","title":"Section B: 40 Case Study Workshops","lecturesCount":12,"dppsCount":12,"notesCount":12,"testsCount":2,"topics":["Conflict of Interest","Public Fund Allocation","Crisis Leadership"]}]}]'::jsonb, '[{"id":"demo-eth-1","title":"Structuring a 250-word Ethics Case Study in 14 minutes","subject":"GS IV Ethics","educatorName":"Kavita Nambiar","duration":"28m","durationMinutes":28,"summary":"Repeatable stakeholder-option-consequence grid for Section B."}]'::jsonb, '[{"id":"upd-eth-1","title":"Indian Bureaucrat Example Bank Updated","date":"09 Dec 2026","tag":"Notes update","body":"30 real-world administrative governance examples formatted for Section A."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Mains aspirants aiming for 120+ in GS Paper IV through structured theory and case studies."},{"q":"Live or recorded?","a":"Live workshops with recorded access till Mains 2027."},{"q":"Where will classes happen?","a":"Inside the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Case study model structures and quote banks are downloadable PDFs."},{"q":"How do I ask doubts?","a":"Via evaluated copy remarks or Study > Doubts."},{"q":"What is the refund policy?","a":"Aarohan Collective provides a 14-day full refund before first evaluation submission."},{"q":"Who do I contact?","a":"Use Talk to a counsellor on this page."}]'::jsonb, '{"liveClasses":"48h Live Workshops","recordedArchive":"Till Mains 2027","tests":"4 Evaluated GS4 tests","notes":"40 Case study briefs + quote bank","mentorship":"Copy evaluation feedback","doubtSupport":"24h evaluator board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-eth-1', 'batch-ethics-cases', 'Nikhil G. (Demo)', 'Ethics Lab', 5, 'Stopped writing generic sermons in GS4 and started writing crisp administrative options.', null, 'Oct 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-sociology-optional', 'yukti-sociology-optional', 'Yukti Sociology Optional', 'Paper I Sociological Thinkers & Paper II Indian Society with Paper I–II interlinking.',
  false, false, 'royal', 'Optional',
  'Optional', 'Sociology Optional', 'English', 'Live + Recorded',
  'Starts 22 Jan', 'Optional 2027', '22 Jan 2027', '18 Months', '180h Live + Tests',
  5999, 12999, 54, 4.9, 276, 1820,
  'edu-kavita', array['edu-kavita']::text[], 'Aarohan Collective', '/images/batches/yukti-sociology-optional.webp', '/images/batches/yukti-sociology-optional-400.webp',
  'approved', '14-day full refund before first optional test copy submission.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":true,"mentorConnect":true}'::jsonb, array['Complete Marx, Durkheim, Weber, Parsons, Merton & Mead mastery', 'Indian thinkers (Srinivas, Ghurye, Desai, Dube) linked to current society', '12 sectional + full-length evaluated Optional tests']::text[], '{"thisWeek":[{"date":"Wed, 22 Jan","time":"03:00 PM – 05:00 PM","subject":"Sociology Paper I","topic":"Emergence of Sociology & Positivism Critique","educator":"Kavita Nambiar"}],"nextWeek":[{"date":"Wed, 29 Jan","time":"03:00 PM – 05:00 PM","subject":"Sociology Paper I","topic":"Durkheim: Social Facts, Solidarity & Suicide","educator":"Kavita Nambiar"}]}'::jsonb,
  '[{"id":"syl-soc-1","subject":"Paper I: Fundamentals of Sociology","totalHours":95,"chapters":[{"id":"ch-soc-1","title":"Sociological Thinkers & Research Methods","lecturesCount":24,"dppsCount":24,"notesCount":24,"testsCount":6,"topics":["Marx & Alienation","Weber Ideal Types","Qualitative vs Quantitative"]}]},{"id":"syl-soc-2","subject":"Paper II: Indian Society","totalHours":85,"chapters":[{"id":"ch-soc-2","title":"Caste, Village, Kinship & Social Change","lecturesCount":22,"dppsCount":22,"notesCount":22,"testsCount":6,"topics":["Sanskritization","Agrarian Class","Urbanization & Gender"]}]}]'::jsonb, '[{"id":"demo-soc-1","title":"Applying Merton''s Anomie to contemporary Indian society","subject":"Sociology","educatorName":"Kavita Nambiar","duration":"39m","durationMinutes":39,"summary":"Demonstrates Paper I thinker-to-Paper II empirical interlinking."}]'::jsonb, '[{"id":"upd-soc-1","title":"Paper I–II Interlinking Matrix Released","date":"14 Dec 2026","tag":"Batch update","body":"Cross-reference table mapping 35 Indian empirical examples to Paper I theories."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Aspirants choosing Sociology Optional for UPSC 2027/2028, including beginners with no prior humanities background."},{"q":"Live or recorded?","a":"Live classes with 18 months of recorded access."},{"q":"Where will classes happen?","a":"Inside the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Thinker-wise summary booklets and Paper II current-affairs supplements."},{"q":"How do I ask doubts?","a":"24h doubt board plus monthly optional mentor check-ins."},{"q":"What is the refund policy?","a":"Aarohan Collective provides a 14-day full refund prior to first test evaluation."},{"q":"Who do I contact?","a":"Use Talk to a counsellor on this page."}]'::jsonb, '{"liveClasses":"180h Live Optional","recordedArchive":"18 months","tests":"12 Evaluated Optional tests","notes":"Paper I & II booklets + thinkers","mentorship":"Monthly Optional pod","doubtSupport":"24h faculty board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-soc-1', 'batch-sociology-optional', 'Priyanka A. (Demo)', 'Sociology 2026', 5, 'Interlinking Paper I thinkers into Paper II questions made my answers read like sociology, not GS.', null, 'Nov 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-pubad-optional', 'yukti-public-administration-optional', 'Yukti Public Administration Optional', 'Administrative Theory (Paper I) + Indian Administration (Paper II) with 2nd ARC & Paper-overlap.',
  false, false, 'black', 'Optional',
  'Optional', 'Public Administration', 'English', 'Live + Recorded',
  'Starts 01 Feb', 'Optional 2027', '01 Feb 2027', '18 Months', '175h Live + Tests',
  5999, 12999, 54, 4.8, 204, 1490,
  'edu-arjun', array['edu-arjun', 'edu-rohan']::text[], 'Samhita Prep', '/images/batches/yukti-public-administration-optional.webp', '/images/batches/yukti-public-administration-optional-400.webp',
  'approved', '7-day 100% refund if fewer than 3 live/recorded classes watched.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":true,"mentorConnect":true}'::jsonb, array['Thinkers from Woodrow Wilson, Taylor, Weber to Simon & Waldo', '2nd ARC recommendations & contemporary administrative reforms', 'High synergy with GS Paper II Governance & GS Paper IV Ethics']::text[], '{"thisWeek":[{"date":"Mon, 01 Feb","time":"03:00 PM – 05:00 PM","subject":"PubAd Paper I","topic":"Classical vs Human Relations Schools","educator":"Arjun Deshmukh"}],"nextWeek":[{"date":"Mon, 08 Feb","time":"03:00 PM – 05:00 PM","subject":"PubAd Paper II","topic":"District Collector, NITI Aayog & Local Governance","educator":"Rohan Chatterjee"}]}'::jsonb,
  '[{"id":"syl-pa-1","subject":"Paper I: Administrative Theory","totalHours":90,"chapters":[{"id":"ch-pa-1","title":"Thinkers, Accountability & Public Policy","lecturesCount":22,"dppsCount":22,"notesCount":22,"testsCount":6,"topics":["New Public Management","Simon Bounded Rationality","Personnel Admin"]}]},{"id":"syl-pa-2","subject":"Paper II: Indian Administration","totalHours":85,"chapters":[{"id":"ch-pa-2","title":"Constitutional Framework to Urban Reforms","lecturesCount":20,"dppsCount":20,"notesCount":20,"testsCount":6,"topics":["PMO & Cabinet Secretariat","73rd/74th Amendments","Disaster & Law-Order"]}]}]'::jsonb, '[{"id":"demo-pa-1","title":"Linking Herbert Simon & Riggs directly into Paper II","subject":"Public Administration","educatorName":"Arjun Deshmukh","duration":"37m","durationMinutes":37,"summary":"Avoids generic GS writing by embedding administrative theorists."}]'::jsonb, '[{"id":"upd-pa-1","title":"2nd ARC Condensed Compendium Ready","date":"11 Dec 2026","tag":"Notes update","body":"15-report ARC summary chart included in Paper II folder."}]'::jsonb, '[{"q":"Who is this batch for?","a":"Aspirants opting for Public Administration Optional seeking strong Paper I–II cross-linkage."},{"q":"Live or recorded?","a":"Live classes with 18-month recorded access."},{"q":"Where will classes happen?","a":"Inside the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Thinker briefs and 2nd ARC tables attached to every module."},{"q":"How do I ask doubts?","a":"24-hour faculty doubt board inside Study > Doubts."},{"q":"What is the refund policy?","a":"Samhita Prep offers a 7-day 100% refund if under 3 classes are watched."},{"q":"Who do I contact?","a":"Use Talk to a counsellor on this page."}]'::jsonb, '{"liveClasses":"175h Live Optional","recordedArchive":"18 months","tests":"12 Evaluated Optional tests","notes":"Thinker briefs + 2nd ARC digest","mentorship":"Monthly Optional connect","doubtSupport":"24h faculty board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-pa-1', 'batch-pubad-optional', 'Saurabh K. (Demo)', 'PubAd 2026', 5, 'Overlapped massively with my GS2 and Ethics prep.', null, 'Nov 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;
insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)
values (
  'batch-daily-ca', 'yukti-daily-current-affairs', 'Yukti Daily Current Affairs', 'Daily 35-minute editorial synthesis + PIB + Sansad TV notes mapped to GS I–IV & Prelims.',
  false, false, 'soft-cloud', 'Current affairs',
  'Current affairs', 'Current Affairs & Editorials', 'Hindi+English', 'Live + Recorded',
  'Live', 'Daily 2027', 'Daily Live', '12 Months', 'Daily 35m Live',
  999, 2999, 67, 4.8, 730, 8950,
  'edu-meera', array['edu-meera', 'edu-vikram', 'edu-arjun']::text[], 'Bodhi Civil Labs', '/images/batches/yukti-daily-current-affairs.webp', '/images/batches/yukti-daily-current-affairs-400.webp',
  'approved', '7-day 100% refund from subscription start date.',
  '{"liveAndRecorded":true,"classNotesPdf":true,"dppsWithSolutions":true,"prelimsMainsTests":true,"doubtSupport24h":true,"answerEvaluation":false,"mentorConnect":false}'::jsonb, array['Daily 8:30 AM crisp 35-minute newspaper + PIB synthesis', '10 daily current-affairs Prelims MCQs + 1 Mains editorial prompt', 'Monthly consolidated GS-wise revision magazine PDF (Hindi & English)']::text[], '{"thisWeek":[{"date":"Mon–Sat","time":"08:30 AM – 09:05 AM","subject":"Current Affairs","topic":"Daily Editorial, PIB & International Summits Brief","educator":"Meera Subramanian"},{"date":"Sunday","time":"10:00 AM – 11:00 AM","subject":"Weekly Round-up","topic":"50 Weekly Current Affairs Prelims MCQ Drill","educator":"Vikramaditya Joshi"}],"nextWeek":[{"date":"Mon–Sat","time":"08:30 AM – 09:05 AM","subject":"Current Affairs","topic":"Policy Bills, SC Verdicts & Economic Indicators","educator":"Arjun Deshmukh"}]}'::jsonb,
  '[{"id":"syl-ca-1","subject":"Daily & Monthly Synthesis","totalHours":180,"chapters":[{"id":"ch-ca-1","title":"Daily 35m Editorial + PIB Briefings","lecturesCount":26,"dppsCount":26,"notesCount":26,"testsCount":4,"topics":["GS1 Society","GS2 Polity & IR","GS3 Economy & Env","GS4 Ethical Cases"]}]}]'::jsonb, '[{"id":"demo-ca-1","title":"How to extract Prelims facts & Mains examples from 2 editorials in 20 mins","subject":"Current Affairs","educatorName":"Meera Subramanian","duration":"24m","durationMinutes":24,"summary":"Live demonstration of syllabus-tagging daily news."}]'::jsonb, '[{"id":"upd-ca-1","title":"November–December Monthly Magazine PDF Live","date":"15 Dec 2026","tag":"Monthly PDF","body":"Bilingual GS-tagged compilation ready for download."}]'::jsonb, '[{"q":"Who is this batch for?","a":"All UPSC aspirants who want disciplined daily newspaper + PIB coverage without spending 3 hours reading."},{"q":"Live or recorded?","a":"Daily 8:30 AM live session plus instant recorded replay."},{"q":"Where will classes happen?","a":"Inside the Yukti IAS Study Area."},{"q":"Where do I get notes?","a":"Daily 3-page bilingual PDFs + Monthly GS-tagged compendium."},{"q":"How do I ask doubts?","a":"Post questions on any daily brief in Study > Doubts."},{"q":"What is the refund policy?","a":"Bodhi Civil Labs offers a 7-day 100% refund window."},{"q":"Who do I contact?","a":"Use Talk to a counsellor on this page."}]'::jsonb, '{"liveClasses":"Daily 35m Live","recordedArchive":"12 months","tests":"Weekly 50-MCQ drills","notes":"Daily PDF + Monthly magazine","mentorship":"Weekly Q&A","doubtSupport":"24h doubt board"}'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,
  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,
  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,
  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,
  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;
insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)
values ('rev-ca-1', 'batch-daily-ca', 'Aditi V. (Demo)', 'Daily CA 2026', 5, 'Cut my newspaper reading time from 2.5 hours down to 40 minutes with better retention.', null, 'Nov 2026')
on conflict (id) do update set
  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;

-- 4. Mentors
insert into public.mentors (id, slug, name, role, surface, program_types, languages, optional_subject, portrait, rating, mentees_count, experience_summary, bio, achievements, status, pricing, available_slots)
values (
  'men-arjun', 'arjun-deshmukh', 'Arjun Deshmukh', 'Polity & Governance Mentor', 'sky',
  array['Prelims Strategy', 'Mains Answer-Writing', '1-on-1 Daily Accountability']::text[], array['English', 'Hindi+English']::text[], 'PSIR', '/images/educators/arjun-deshmukh.webp',
  4.9, 310, '9 yrs mentoring (Demo Profile)', 'Fictional demo mentor profile. Helps working professionals and full-time aspirants build crisp Laxmikanth-to-current-affairs revision loops and GS-II constitutional structure.', array['Guided 300+ demo cohorts across GS-II and Prelims Polity', 'Created the 4-Quadrant Directive Word Answer Matrix', 'Former constitutional policy researcher (fictional demo background)']::text[],
  'approved', '{"Monthly":4500,"Quarterly":11999,"Until-exam":24999}'::jsonb, '[{"id":"slot-arjun-1","dateLabel":"Fri, 19 Dec","timeLabel":"06:30 PM IST"},{"id":"slot-arjun-2","dateLabel":"Sun, 21 Dec","timeLabel":"11:00 AM IST"},{"id":"slot-arjun-3","dateLabel":"Tue, 23 Dec","timeLabel":"08:00 PM IST"},{"id":"slot-arjun-4","dateLabel":"Thu, 25 Dec","timeLabel":"07:00 PM IST"}]'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, role = excluded.role, surface = excluded.surface,
  program_types = excluded.program_types, languages = excluded.languages, pricing = excluded.pricing,
  available_slots = excluded.available_slots, status = excluded.status;
insert into public.mentors (id, slug, name, role, surface, program_types, languages, optional_subject, portrait, rating, mentees_count, experience_summary, bio, achievements, status, pricing, available_slots)
values (
  'men-kavita', 'kavita-nambiar', 'Kavita Nambiar', 'Answer Writing & Ethics Coach', 'royal',
  array['Mains Answer-Writing', 'Optional Subject', 'Interview / DAF Guidance']::text[], array['English']::text[], 'Sociology', '/images/educators/kavita-nambiar.webp',
  4.9, 275, '10 yrs coaching (Demo Profile)', 'Fictional demo mentor profile. Specializes in daily timed answer evaluation, GS-IV Ethics case studies, philosophical essays, and Sociology Paper I/II integration.', array['Evaluated 12,000+ practice Mains scripts in demo cohorts', 'Authored the Stakeholder Matrix template for Ethics Paper IV', 'Conducted 180+ DAF personality mock panels (fictional demo)']::text[],
  'approved', '{"Monthly":4999,"Quarterly":13499,"Until-exam":26999}'::jsonb, '[{"id":"slot-kavita-1","dateLabel":"Sat, 20 Dec","timeLabel":"05:30 PM IST"},{"id":"slot-kavita-2","dateLabel":"Mon, 22 Dec","timeLabel":"07:30 PM IST"},{"id":"slot-kavita-3","dateLabel":"Wed, 24 Dec","timeLabel":"10:30 AM IST"}]'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, role = excluded.role, surface = excluded.surface,
  program_types = excluded.program_types, languages = excluded.languages, pricing = excluded.pricing,
  available_slots = excluded.available_slots, status = excluded.status;
insert into public.mentors (id, slug, name, role, surface, program_types, languages, optional_subject, portrait, rating, mentees_count, experience_summary, bio, achievements, status, pricing, available_slots)
values (
  'men-vikram', 'vikramaditya-joshi', 'Vikramaditya Joshi', 'Economy & GS-III Strategist', 'soft-cloud',
  array['Prelims Strategy', 'Mains Answer-Writing', 'Interview / DAF Guidance']::text[], array['English', 'Hindi+English']::text[], 'Economics', '/images/educators/vikramaditya-joshi.webp',
  4.9, 240, '11 yrs advisory (Demo Profile)', 'Fictional demo mentor profile. Designs error-reduction blueprints for Prelims Economy, Union Budget synthesis, and data-backed GS-III Mains answers.', array['Built the 15-year PYQ elimination diagnostic sheet', 'Mentored economics & finance graduates in DAF articulation', 'Weekly macro-economic tracker curator (fictional demo)']::text[],
  'approved', '{"Monthly":4800,"Quarterly":12999,"Until-exam":25999}'::jsonb, '[{"id":"slot-vikram-1","dateLabel":"Fri, 19 Dec","timeLabel":"07:00 PM IST"},{"id":"slot-vikram-2","dateLabel":"Sun, 21 Dec","timeLabel":"04:00 PM IST"},{"id":"slot-vikram-3","dateLabel":"Tue, 23 Dec","timeLabel":"06:00 PM IST"}]'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, role = excluded.role, surface = excluded.surface,
  program_types = excluded.program_types, languages = excluded.languages, pricing = excluded.pricing,
  available_slots = excluded.available_slots, status = excluded.status;
insert into public.mentors (id, slug, name, role, surface, program_types, languages, optional_subject, portrait, rating, mentees_count, experience_summary, bio, achievements, status, pricing, available_slots)
values (
  'men-meera', 'meera-subramanian', 'Meera Subramanian', 'History & PSIR Optional Mentor', 'black',
  array['Optional Subject', 'Mains Answer-Writing', '1-on-1 Daily Accountability']::text[], array['English', 'Hindi']::text[], 'PSIR', '/images/educators/meera-subramanian.webp',
  4.8, 265, '8 yrs mentoring (Demo Profile)', 'Fictional demo mentor profile. Pairs bilingual GS History revision with deep PSIR scholar linkages and daily accountability check-ins.', array['Designed chronological memory timelines for Modern India', 'Specializes in bilingual Hindi and English conceptual clarity', 'Leads small-group 6-aspirant PSIR pods (fictional demo)']::text[],
  'approved', '{"Monthly":4200,"Quarterly":11499,"Until-exam":23499}'::jsonb, '[{"id":"slot-meera-1","dateLabel":"Sat, 20 Dec","timeLabel":"06:30 PM IST"},{"id":"slot-meera-2","dateLabel":"Mon, 22 Dec","timeLabel":"05:00 PM IST"},{"id":"slot-meera-3","dateLabel":"Wed, 24 Dec","timeLabel":"03:00 PM IST"}]'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, role = excluded.role, surface = excluded.surface,
  program_types = excluded.program_types, languages = excluded.languages, pricing = excluded.pricing,
  available_slots = excluded.available_slots, status = excluded.status;
insert into public.mentors (id, slug, name, role, surface, program_types, languages, optional_subject, portrait, rating, mentees_count, experience_summary, bio, achievements, status, pricing, available_slots)
values (
  'men-ananya', 'ananya-kulkarni', 'Ananya Kulkarni', 'Prelims Elimination & Geography Mentor', 'sky',
  array['Prelims Strategy', '1-on-1 Daily Accountability']::text[], array['English', 'Hindi+English']::text[], 'Geography', '/images/educators/ananya-kulkarni.webp',
  4.8, 195, '7 yrs mentoring (Demo Profile)', 'Fictional demo mentor profile. Focuses on clearing the Prelims threshold through weekly error logs, map accuracy, and daily target accountability.', array['Created the 3-tier Prelims Mock Error Log system', 'Curates 50-place weekly atlas drills', 'Specializes in Geography Optional map-point feedback']::text[],
  'approved', '{"Monthly":3999,"Quarterly":10999,"Until-exam":21999}'::jsonb, '[{"id":"slot-ananya-1","dateLabel":"Fri, 19 Dec","timeLabel":"05:00 PM IST"},{"id":"slot-ananya-2","dateLabel":"Sun, 21 Dec","timeLabel":"12:00 PM IST"},{"id":"slot-ananya-3","dateLabel":"Tue, 23 Dec","timeLabel":"07:30 PM IST"}]'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, role = excluded.role, surface = excluded.surface,
  program_types = excluded.program_types, languages = excluded.languages, pricing = excluded.pricing,
  available_slots = excluded.available_slots, status = excluded.status;
insert into public.mentors (id, slug, name, role, surface, program_types, languages, optional_subject, portrait, rating, mentees_count, experience_summary, bio, achievements, status, pricing, available_slots)
values (
  'men-rohan', 'rohan-chatterjee', 'Rohan Chatterjee', 'CSAT & Working-Aspirant Coach', 'royal',
  array['Prelims Strategy', '1-on-1 Daily Accountability', 'Interview / DAF Guidance']::text[], array['English', 'Hindi']::text[], 'Public Administration', '/images/educators/rohan-chatterjee.webp',
  4.7, 220, '6 yrs coaching (Demo Profile)', 'Fictional demo mentor profile. Helps working professionals optimize 4-hour weekday study windows and eliminate CSAT Paper-II anxiety.', array['Built 4-hour-per-day working aspirant study blueprints', 'Trained 1,500+ learners in CSAT comprehension pacing', 'Runs Sunday evening accountability check-in pods']::text[],
  'approved', '{"Monthly":3799,"Quarterly":9999,"Until-exam":19999}'::jsonb, '[{"id":"slot-rohan-1","dateLabel":"Sat, 20 Dec","timeLabel":"08:30 PM IST"},{"id":"slot-rohan-2","dateLabel":"Mon, 22 Dec","timeLabel":"08:00 PM IST"},{"id":"slot-rohan-3","dateLabel":"Thu, 25 Dec","timeLabel":"09:00 AM IST"}]'::jsonb
)
on conflict (id) do update set
  slug = excluded.slug, name = excluded.name, role = excluded.role, surface = excluded.surface,
  program_types = excluded.program_types, languages = excluded.languages, pricing = excluded.pricing,
  available_slots = excluded.available_slots, status = excluded.status;

-- 5. Coupons & Checkout Add-ons
insert into public.coupons (code, title, type, value, max_discount, min_order, stage_filter, expired, description, scope)
values ('YUKTI10', '10% off on any batch', 'percent', 10, 1500, 999, null, false, '10% instant discount up to ₹1,500 on orders above ₹999.', 'global')
on conflict (code) do update set
  title = excluded.title, type = excluded.type, value = excluded.value, max_discount = excluded.max_discount,
  min_order = excluded.min_order, stage_filter = excluded.stage_filter, expired = excluded.expired, description = excluded.description;
insert into public.coupons (code, title, type, value, max_discount, min_order, stage_filter, expired, description, scope)
values ('FIRST500', '₹500 off first enrolment', 'flat', 500, null, 1499, null, false, 'Flat ₹500 off on your first batch or mentorship order of ₹1,499 or more.', 'global')
on conflict (code) do update set
  title = excluded.title, type = excluded.type, value = excluded.value, max_discount = excluded.max_discount,
  min_order = excluded.min_order, stage_filter = excluded.stage_filter, expired = excluded.expired, description = excluded.description;
insert into public.coupons (code, title, type, value, max_discount, min_order, stage_filter, expired, description, scope)
values ('MAINS15', '15% off Mains & Optional', 'percent', 15, 1800, 2000, array['Mains', 'Optional']::text[], false, '15% off up to ₹1,800 on Mains and Optional subject cohorts.', 'global')
on conflict (code) do update set
  title = excluded.title, type = excluded.type, value = excluded.value, max_discount = excluded.max_discount,
  min_order = excluded.min_order, stage_filter = excluded.stage_filter, expired = excluded.expired, description = excluded.description;
insert into public.coupons (code, title, type, value, max_discount, min_order, stage_filter, expired, description, scope)
values ('YUKTI2025', 'Expired archive code', 'flat', 1000, null, 1000, null, true, 'Expired promotional code from 2025 cycle.', 'global')
on conflict (code) do update set
  title = excluded.title, type = excluded.type, value = excluded.value, max_discount = excluded.max_discount,
  min_order = excluded.min_order, stage_filter = excluded.stage_filter, expired = excluded.expired, description = excluded.description;
insert into public.checkout_addons (id, title, description, price, active)
values ('addon-printed-notes', 'Printed notes courier pack', 'Spiral-bound GS & current affairs booklets delivered in 5–7 business days.', 999, true)
on conflict (id) do update set
  title = excluded.title, description = excluded.description, price = excluded.price, active = true;
insert into public.checkout_addons (id, title, description, price, active)
values ('addon-test-upgrade', 'Test series upgrade (+12 full mocks)', 'Adds 12 full-length Prelims & Mains mock tests with detailed solution PDFs.', 799, true)
on conflict (id) do update set
  title = excluded.title, description = excluded.description, price = excluded.price, active = true;
insert into public.checkout_addons (id, title, description, price, active)
values ('addon-mentor-session', '1:1 mentor strategy session (45 min)', 'One onboarding call with a subject mentor to customize your weekly timetable.', 599, true)
on conflict (id) do update set
  title = excluded.title, description = excluded.description, price = excluded.price, active = true;

-- 6. Educator Applications, Content Library, Payouts & Support Tickets
insert into public.educator_applications (id, institute_name, applicant_name, email, phone, subjects, kyc_doc_name, bank_last4, status, review_note, submitted_at)
values ('app-edu-1', 'Pragyan Civil Academy', 'Dr. Siddharth Rao', 'siddharth@pragyan.example', '+91 98110 22334', array['Science & Technology', 'Internal Security']::text[], 'pragyan-pan-registration.pdf', '4821', 'pending', null, '2026-12-16T11:20:00Z'::timestamptz)
on conflict (id) do update set status = excluded.status;
insert into public.educator_applications (id, institute_name, applicant_name, email, phone, subjects, kyc_doc_name, bank_last4, status, review_note, submitted_at)
values ('app-edu-2', 'Samhita Prep', 'Arjun Deshmukh', 'arjun@samhita.example', '+91 98200 11223', array['Indian Polity', 'Governance', 'Public Administration']::text[], 'samhita-kyc-verified.pdf', '9014', 'approved', null, '2026-11-02T09:00:00Z'::timestamptz)
on conflict (id) do update set status = excluded.status;
insert into public.content_library (id, title, folder, kind, size_label, status, version, uploaded_at)
values ('lib-1', 'Polity Lecture 01 — Making of the Constitution.mp4', 'GS-II Polity', 'Video', '640 MB • 1080p', 'Ready', 'v1.2', '14 Dec 2026')
on conflict (id) do update set status = excluded.status, version = excluded.version;
insert into public.content_library (id, title, folder, kind, size_label, status, version, uploaded_at)
values ('lib-2', 'Preamble & Basic Structure Annotated Slides.pdf', 'GS-II Polity', 'PDF Notes', '4.8 MB', 'Ready', 'v2.0', '15 Dec 2026')
on conflict (id) do update set status = excluded.status, version = excluded.version;
insert into public.content_library (id, title, folder, kind, size_label, status, version, uploaded_at)
values ('lib-3', 'RBI Monetary Policy Corridor DPP-04.pdf', 'GS-III Economy', 'DPP Sheet', '1.9 MB', 'Ready', 'v1.0', '16 Dec 2026')
on conflict (id) do update set status = excluded.status, version = excluded.version;
insert into public.payouts (id, educator_id, educator_name, institute, period, gross_amount, commission_amount, net_amount, status, utr)
values ('PAY-2026-11', 'edu-arjun', 'Arjun Deshmukh', 'Samhita Prep', 'Nov 2026', 420000, 63000, 357000, 'Processed', 'UTR998120441')
on conflict (id) do update set status = excluded.status, utr = excluded.utr;
insert into public.payouts (id, educator_id, educator_name, institute, period, gross_amount, commission_amount, net_amount, status, utr)
values ('PAY-2026-12A', 'edu-kavita', 'Kavita Nambiar', 'Aarohan Collective', 'Dec 2026 (Cycle 1)', 285000, 42750, 242250, 'Pending', null)
on conflict (id) do update set status = excluded.status, utr = excluded.utr;
insert into public.payouts (id, educator_id, educator_name, institute, period, gross_amount, commission_amount, net_amount, status, utr)
values ('PAY-2026-12B', 'edu-vikram', 'Vikramaditya Joshi', 'Bodhi Civil Labs', 'Dec 2026 (Cycle 1)', 310000, 46500, 263500, 'Pending', null)
on conflict (id) do update set status = excluded.status, utr = excluded.utr;
insert into public.support_tickets (id, user_name, role, subject, category, message, status, reply, created_at)
values ('TKT-301', 'Aarav Sharma (Demo)', 'student', 'Printed notes courier tracking number', 'Batch Access', 'Where can I check dispatch tracking for optional printed GS notes?', 'Open', null, '2026-12-17T10:00:00Z'::timestamptz)
on conflict (id) do update set status = excluded.status, reply = excluded.reply;
insert into public.support_tickets (id, user_name, role, subject, category, message, status, reply, created_at)
values ('TKT-302', 'Meera Subramanian', 'educator', 'Enable bilingual caption tracks on History maps batch', 'Technical', 'Please verify Hindi caption sync for Lecture 4.', 'Resolved', 'Caption track verified and live across all 28 lectures.', '2026-12-14T15:30:00Z'::timestamptz)
on conflict (id) do update set status = excluded.status, reply = excluded.reply;

commit;
