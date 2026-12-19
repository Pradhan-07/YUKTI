import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const dataDir = resolve(rootDir, 'src', 'data');
const outFile = resolve(rootDir, 'supabase', 'seed.sql');

function readJson(filename) {
  return JSON.parse(readFileSync(resolve(dataDir, filename), 'utf8'));
}

function sqlText(val) {
  if (val === null || val === undefined) return 'null';
  return `'${String(val).replace(/'/g, "''")}'`;
}

function sqlBool(val) {
  return val ? 'true' : 'false';
}

function sqlNum(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? String(n) : String(fallback);
}

function sqlInt(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? String(Math.round(n)) : String(fallback);
}

function sqlTextArray(arr) {
  if (!arr || arr.length === 0) return `'{}'::text[]`;
  return `array[${arr.map((item) => sqlText(item)).join(', ')}]::text[]`;
}

function sqlJsonb(obj) {
  return `${sqlText(JSON.stringify(obj))}::jsonb`;
}

const educators = readJson('educators.json');
const batches = readJson('batches.json');
const mentors = readJson('mentors.json');
const content = readJson('content.json');
const extraData = readJson('extraData.json');

const educatorIdByName = new Map(educators.map((e) => [e.name, e.id]));

const lines = [
  '-- ============================================================================',
  '-- Yukti IAS — Auto-generated Seed Data (from src/data/*.json)',
  '-- Regenerate via: node scripts/generate-supabase-seed.mjs',
  '-- ============================================================================',
  '',
  'begin;',
  '',
  '-- 1. CMS Settings',
  `insert into public.cms_settings (id, hero_headline, hero_subheadline, offer_ticker_items, maintenance_mode, allow_demo_checkout, platform_commission_percent, gst_percent, home_faqs)`,
  `values (`,
  `  1,`,
  `  ${sqlText('Prepare for UPSC with mentors who have walked the path')},`,
  `  ${sqlText('Structured subject batches from independent educator collectives, paired with a separate 1-on-1 mentorship track.')},`,
  `  ${sqlTextArray(['Use YUKTI10 at checkout', 'Save ₹500 with FIRST500', 'MAINS15 for Mains & Optionals'])},`,
  `  false,`,
  `  true,`,
  `  15,`,
  `  18,`,
  `  ${sqlJsonb(content.homeFaqs || [])}`,
  `)`,
  `on conflict (id) do update set`,
  `  hero_headline = excluded.hero_headline,`,
  `  hero_subheadline = excluded.hero_subheadline,`,
  `  offer_ticker_items = excluded.offer_ticker_items,`,
  `  home_faqs = excluded.home_faqs;`,
  '',
  '-- 2. Educators',
];

for (const edu of educators) {
  lines.push(
    `insert into public.educators (id, name, institute, title, bio, avatar, portrait, rating, students_count, experience_years, specialties, refund_policy_default, status, commission_percent)`,
    `values (${sqlText(edu.id)}, ${sqlText(edu.name)}, ${sqlText(edu.institute)}, ${sqlText(edu.title)}, ${sqlText(edu.bio)}, ${sqlText(edu.avatar)}, ${sqlText(edu.portrait)}, ${sqlNum(edu.rating, 4.8)}, ${sqlInt(edu.studentsCount)}, ${sqlInt(edu.experienceYears, 5)}, ${sqlTextArray(edu.specialties)}, ${sqlText(edu.refundPolicyDefault)}, ${sqlText(edu.status || 'approved')}, ${sqlInt(edu.commissionPercent, 15)})`,
    `on conflict (id) do update set`,
    `  name = excluded.name, institute = excluded.institute, title = excluded.title, bio = excluded.bio,`,
    `  avatar = excluded.avatar, portrait = excluded.portrait, rating = excluded.rating,`,
    `  students_count = excluded.students_count, experience_years = excluded.experience_years,`,
    `  specialties = excluded.specialties, refund_policy_default = excluded.refund_policy_default, status = excluded.status;`
  );
}

lines.push('', '-- 3. Batches & Reviews');
for (const b of batches) {
  lines.push(
    `insert into public.batches (id, slug, title, subtitle, featured, is_new, surface, stage, category_tag, subject, language, mode, status_chip, target_badge, start_date, validity, duration, price, mrp, discount_percent, rating, reviews_count, enrolled_count, educator_id, educator_ids, institute_name, image, thumbnail_400, status, refund_policy, inclusions, highlights, weekly_schedule, syllabus, demo_lectures, updates, faqs, compare_specs)`,
    `values (`,
    `  ${sqlText(b.id)}, ${sqlText(b.slug)}, ${sqlText(b.title)}, ${sqlText(b.subtitle)},`,
    `  ${sqlBool(b.featured)}, ${sqlBool(b.isNew)}, ${sqlText(b.surface || null)}, ${sqlText(b.stage)},`,
    `  ${sqlText(b.categoryTag)}, ${sqlText(b.subject)}, ${sqlText(b.language)}, ${sqlText(b.mode)},`,
    `  ${sqlText(b.statusChip)}, ${sqlText(b.targetBadge)}, ${sqlText(b.startDate)}, ${sqlText(b.validity)}, ${sqlText(b.duration)},`,
    `  ${sqlInt(b.price)}, ${sqlInt(b.mrp)}, ${sqlInt(b.discountPercent)}, ${sqlNum(b.rating, 4.8)}, ${sqlInt(b.reviewsCount)}, ${sqlInt(b.enrolledCount)},`,
    `  ${sqlText(b.educatorId)}, ${sqlTextArray(b.educatorIds)}, ${sqlText(b.instituteName)}, ${sqlText(b.image)}, ${sqlText(b.thumbnail400)},`,
    `  ${sqlText(b.status || 'approved')}, ${sqlText(b.refundPolicy)},`,
    `  ${sqlJsonb(b.inclusions || {})}, ${sqlTextArray(b.highlights)}, ${sqlJsonb(b.weeklySchedule || {})},`,
    `  ${sqlJsonb(b.syllabus || [])}, ${sqlJsonb(b.demoLectures || [])}, ${sqlJsonb(b.updates || [])}, ${sqlJsonb(b.faqs || [])}, ${sqlJsonb(b.compareSpecs || {})}`,
    `)`,
    `on conflict (id) do update set`,
    `  slug = excluded.slug, title = excluded.title, subtitle = excluded.subtitle, featured = excluded.featured,`,
    `  is_new = excluded.is_new, surface = excluded.surface, stage = excluded.stage, price = excluded.price, mrp = excluded.mrp,`,
    `  discount_percent = excluded.discount_percent, status = excluded.status, inclusions = excluded.inclusions,`,
    `  highlights = excluded.highlights, weekly_schedule = excluded.weekly_schedule, syllabus = excluded.syllabus,`,
    `  demo_lectures = excluded.demo_lectures, updates = excluded.updates, faqs = excluded.faqs, compare_specs = excluded.compare_specs;`
  );

  for (const r of b.reviews || []) {
    lines.push(
      `insert into public.batch_reviews (id, batch_id, student_name, cohort, rating, comment, educator_reply, review_date)`,
      `values (${sqlText(r.id)}, ${sqlText(b.id)}, ${sqlText(r.studentName)}, ${sqlText(r.cohort)}, ${sqlNum(r.rating, 5)}, ${sqlText(r.comment)}, ${sqlText(r.educatorReply || null)}, ${sqlText(r.date)})`,
      `on conflict (id) do update set`,
      `  comment = excluded.comment, educator_reply = excluded.educator_reply, rating = excluded.rating;`
    );
  }
}

lines.push('', '-- 4. Mentors');
for (const m of mentors) {
  lines.push(
    `insert into public.mentors (id, slug, name, role, surface, program_types, languages, optional_subject, portrait, rating, mentees_count, experience_summary, bio, achievements, status, pricing, available_slots)`,
    `values (`,
    `  ${sqlText(m.id)}, ${sqlText(m.slug)}, ${sqlText(m.name)}, ${sqlText(m.role)}, ${sqlText(m.surface || null)},`,
    `  ${sqlTextArray(m.programTypes)}, ${sqlTextArray(m.languages)}, ${sqlText(m.optionalSubject)}, ${sqlText(m.portrait)},`,
    `  ${sqlNum(m.rating, 4.8)}, ${sqlInt(m.menteesCount)}, ${sqlText(m.experienceSummary)}, ${sqlText(m.bio)}, ${sqlTextArray(m.achievements)},`,
    `  ${sqlText(m.status || 'approved')}, ${sqlJsonb(m.pricing)}, ${sqlJsonb(m.availableSlots || [])}`,
    `)`,
    `on conflict (id) do update set`,
    `  slug = excluded.slug, name = excluded.name, role = excluded.role, surface = excluded.surface,`,
    `  program_types = excluded.program_types, languages = excluded.languages, pricing = excluded.pricing,`,
    `  available_slots = excluded.available_slots, status = excluded.status;`
  );
}

lines.push('', '-- 5. Coupons & Checkout Add-ons');
for (const c of content.coupons || []) {
  lines.push(
    `insert into public.coupons (code, title, type, value, max_discount, min_order, stage_filter, expired, description, scope)`,
    `values (${sqlText(c.code)}, ${sqlText(c.title)}, ${sqlText(c.type)}, ${sqlInt(c.value)}, ${c.maxDiscount ? sqlInt(c.maxDiscount) : 'null'}, ${sqlInt(c.minOrder)}, ${c.stageFilter ? sqlTextArray(c.stageFilter) : 'null'}, ${sqlBool(c.expired)}, ${sqlText(c.description)}, ${sqlText(c.scope || 'global')})`,
    `on conflict (code) do update set`,
    `  title = excluded.title, type = excluded.type, value = excluded.value, max_discount = excluded.max_discount,`,
    `  min_order = excluded.min_order, stage_filter = excluded.stage_filter, expired = excluded.expired, description = excluded.description;`
  );
}

for (const a of content.checkoutAddons || []) {
  lines.push(
    `insert into public.checkout_addons (id, title, description, price, active)`,
    `values (${sqlText(a.id)}, ${sqlText(a.title)}, ${sqlText(a.description)}, ${sqlInt(a.price)}, true)`,
    `on conflict (id) do update set`,
    `  title = excluded.title, description = excluded.description, price = excluded.price, active = true;`
  );
}

lines.push('', '-- 6. Educator Applications, Content Library, Payouts & Support Tickets');
for (const app of extraData.educatorApplications || []) {
  lines.push(
    `insert into public.educator_applications (id, institute_name, applicant_name, email, phone, subjects, kyc_doc_name, bank_last4, status, review_note, submitted_at)`,
    `values (${sqlText(app.id)}, ${sqlText(app.instituteName)}, ${sqlText(app.applicantName)}, ${sqlText(app.email)}, ${sqlText(app.phone)}, ${sqlTextArray(app.subjects)}, ${sqlText(app.kycDocName)}, ${sqlText(app.bankLast4)}, ${sqlText(app.status)}, ${sqlText(app.reviewNote || null)}, ${sqlText(app.submittedAt)}::timestamptz)`,
    `on conflict (id) do update set status = excluded.status;`
  );
}

for (const item of extraData.contentLibrary || []) {
  lines.push(
    `insert into public.content_library (id, title, folder, kind, size_label, status, version, uploaded_at)`,
    `values (${sqlText(item.id)}, ${sqlText(item.title)}, ${sqlText(item.folder)}, ${sqlText(item.kind)}, ${sqlText(item.sizeLabel)}, ${sqlText(item.status)}, ${sqlText(item.version)}, ${sqlText(item.uploadedAt)})`,
    `on conflict (id) do update set status = excluded.status, version = excluded.version;`
  );
}

for (const p of extraData.payouts || []) {
  const eduId = educatorIdByName.get(p.educatorName) || null;
  lines.push(
    `insert into public.payouts (id, educator_id, educator_name, institute, period, gross_amount, commission_amount, net_amount, status, utr)`,
    `values (${sqlText(p.id)}, ${sqlText(eduId)}, ${sqlText(p.educatorName)}, ${sqlText(p.institute)}, ${sqlText(p.period)}, ${sqlInt(p.grossAmount)}, ${sqlInt(p.commissionAmount)}, ${sqlInt(p.netAmount)}, ${sqlText(p.status)}, ${sqlText(p.utr || null)})`,
    `on conflict (id) do update set status = excluded.status, utr = excluded.utr;`
  );
}

for (const t of extraData.supportTickets || []) {
  lines.push(
    `insert into public.support_tickets (id, user_name, role, subject, category, message, status, reply, created_at)`,
    `values (${sqlText(t.id)}, ${sqlText(t.userName)}, ${sqlText(t.role)}, ${sqlText(t.subject)}, ${sqlText(t.category)}, ${sqlText(t.message)}, ${sqlText(t.status)}, ${sqlText(t.reply || null)}, ${sqlText(t.createdAt)}::timestamptz)`,
    `on conflict (id) do update set status = excluded.status, reply = excluded.reply;`
  );
}

lines.push('', 'commit;', '');

writeFileSync(outFile, lines.join('\n'), 'utf8');
console.log(
  `Generated ${outFile}: ${educators.length} educators, ${batches.length} batches, ${mentors.length} mentors.`
);
