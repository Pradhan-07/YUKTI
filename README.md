# Yukti IAS — UPSC Civil Services Batches & Mentorship Marketplace

An interactive frontend prototype for **Yukti IAS**, a multi-educator UPSC Civil Services edtech marketplace featuring PW-style structured subject **Batches**, a separate **1-on-1 Mentorship** section, OTP-based mobile login, unified checkout & mock payment gateway, and a full learner **Study Area**.

> **Demo content notice:** All educator profiles, institutes, cohort metrics, student reviews, prices, coupons, and payment flows are fictional demo data persisted locally in your browser (`localStorage`). No real toppers, officers, or guaranteed-selection claims are made.

---

## Tech Stack

- **Framework:** React 19, TypeScript, Vite 8
- **Styling & Design System:** Tailwind CSS v4 + CSS custom properties (`src/styles/tokens.css`), `Inter` typeface (`font-feature-settings: "ss01"`)
- **Routing:** React Router v7
- **State & Persistence:** Zustand (`persist` middleware under `yukti-ias-marketplace-v2`)
- **Motion & Charts:** Framer Motion (respecting `prefers-reduced-motion`) & Recharts
- **Icons:** Lucide React

---

## Design System

Strict monochrome palette (`#000000`, `#ffffff`, `#efefef`, `#f3f3f3`, `#5e5e5e`, `#4b4b4b`, `#afafaf`, `#282828`, `#e2e2e2`) with `#0000ee` reserved exclusively for inline legal links:
- **Pills (`999px`):** Buttons, filter chips, tabs, coupon "Apply", floating counsellor pill
- **Cards (`16px`):** Flat by default (`1px` hairline border), elevated shadows reserved for hero/price/checkout cards and floating pills
- **Inputs (`8px`):** `#efefef` fill (`#f3f3f3` when nested inside soft cards)
- **Images:** Unique 4:3 flat editorial monochrome illustrations per batch (`/public/images/batches/<slug>.webp` + `-400.webp`) and 4:5 B&W studio portraits for educators/mentors (`/public/images/educators/<slug>.webp`)

---

## Site Map & Routes

| Route | Purpose |
| --- | --- |
| `/` | Home page: hero with Find Your Batch card, trust strip, featured batches, Mentorship promo band, educators, benefits, blog, flat FAQ |
| `/batches` | Batch catalog with left filters (stage, language, mode, subject, educator, price, start date), search, sort, and compare selection |
| `/batches/:slug` | PW-style batch detail: sticky price card, mobile sticky bar, scroll-spy tabs, demo modal, weekly schedule, syllabus accordion, comparison table, FAQs |
| `/compare?a=&b=` | Side-by-side comparison across two batches |
| `/mentorship` | Separate 1-on-1 mentorship section with program tracks, tiers, and mentor directory |
| `/mentorship/:id` | Mentor profile, Monthly/Quarterly/Until-exam tiers, and slot calendar |
| `/login` | Passwordless split-card `+91` mobile + 6-digit OTP flow (`Demo OTP: 123456`) with optional first-time setup and Educator/Admin role login |
| `/cart` & `/checkout` & `/checkout/:orderId` | Unified checkout: add-ons, single-coupon enforcement, UPI/Card/Netbanking/Wallet/EMI mock gateway, success/failed/pending simulation |
| `/payment/success` & `/payment/failed` | Order confirmation / pending / retry views |
| `/purchases` | Order history with downloadable `.txt` mock GST invoices |
| `/study` | Today's classes, enrolled batches, upcoming mentorship sessions, downloads, quick links |
| `/study/:batchId` | Batch study view: progress bar, subject/chapter lecture rows (Video, Notes PDF, DPP, DPP Video), weekly schedule, interactive tests + Recharts analytics |
| `/study/:batchId/watch/:lectureId` | Lecture player (0.5x–2x speed, quality, audio-only mode, bookmark, timestamped notes, ask doubt) |
| `/study/planner` | Subject, daily hours, and target exam date study plan generator with streak counter |
| `/study/doubts` | Submit doubts with image attachment and track 24h faculty SLA |
| `/educator` | Educator console: create batches (pending admin review), enrolment chart, revenue summary |
| `/admin` | Admin moderation console: approve or reject pending batches and mentor profiles |
| `/pricing`, `/blog`, `/blog/:slug`, `/contact`, `/privacy` | Pricing plans, editorial articles, support form, and privacy/refund overview |

---

## Demo Credentials & Coupons

- **Mobile OTP Login:** Any 10-digit number + Demo OTP **`123456`** (or click **Autofill 123456**)
- **Coupons (1 coupon per order):**
  - `YUKTI10` — 10% off up to ₹1,500 (min order ₹999)
  - `FIRST500` — Flat ₹500 off (min order ₹1,499)
  - `MAINS15` — 15% off up to ₹1,800 on Mains & Optional batches
  - `YUKTI2025` — Expired demo code (tests expired coupon validation)
- **Role Switcher:** Available in the black footer (`Student` / `Educator` / `Admin` + `Reset demo data`).

---

## Running Locally

```bash
npm install
npm run dev      # Starts Vite dev server at http://localhost:5173
npm run build    # Type-checks (tsc -b) and builds production bundle
npm run lint     # Runs oxlint across src/
```
# YUKTI
