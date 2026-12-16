# Sakhi Udaan — Admin Control Panel & Brand Advertisement Portal

Standalone Admin Panel built with **React 19 + TypeScript + Vite + Tailwind CSS v4** to manage the **Sakhi Udaan** platform, run paid brand/company/product advertisements for fixed durations, and handle incoming brand sponsorship emails.

## Features Included
- **Super Admin Login (`src/components/AdminLogin.tsx`)**
  - Default local login: `admin@sakhiudaan.org` / `sakhi@2026`
- **Overview Dashboard (`src/components/DashboardView.tsx`)**
  - Collected & pending ad revenue (₹ INR), live campaign count, unread company mails, CTR metrics, and revenue by ad slot.
- **Brand Advertisement Manager (`src/components/AdCampaignManager.tsx`)**
  - Publish, edit, pause/resume, or delete paid ads for **7 / 15 / 30 days** (or custom start/end dates).
  - Supports image URLs or direct local banner upload with a **Live Main-Website Banner Preview**.
  - Tracks payment status (`Paid`, `Invoice Sent`, `Pending`) and target URLs.
- **Brand Inquiry Mailbox (`src/components/BrandMailbox.tsx`)**
  - Dedicated inbox to read advertisement inquiry emails from companies & brands.
  - Reply inside the panel (or launch your default mail app), archive, log new leads, or click **Approve & Create Ad** to convert any company email directly into a scheduled ad campaign.
- **Ad Pricing & Billing (`src/components/PricingManager.tsx`)**
  - Editable rate cards for Starter, Growth, and Hero brand sponsorship slots + invoice ledger.
- **Main Site Controls (`src/components/SiteControlView.tsx`)**
  - Master toggles for Ads ON/OFF, Smart Match, Community Chat, Sakhi AI, Profit Calculator, Maintenance Mode, and Top Announcement Strip.
- **Future Main Website Connection (`src/components/IntegrationHub.tsx` + `supabase/admin_ads_schema.sql`)**
  - Runs 100% standalone right now via `localStorage` (no backend required). Ready to connect to your main Sakhi Udaan Supabase database whenever you want in the future.

## Run Locally / in Antigravity

```bash
npm install
npm run dev
```

Open `http://localhost:5174` in your browser.
