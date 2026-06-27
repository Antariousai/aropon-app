# Handoff: আরোপন (Aropon) — DokanKhata Shop-Ledger App

## Overview
A **Bangla-first, offline-first mobile app** for small Bangladeshi grocery (মুদি দোকান) shopkeepers to run daily operations from a phone: record sales/purchases, track customer credit (বাকি) and dealer dues, manage stock, handle loans/installments (কিস্তি), and see clear daily/monthly accounts.

This bundle contains a **12-screen high-fidelity design** covering the full app: onboarding, the core khata (ledger) flows, money entry, accounting, inventory, loans, and settings.

## About the Design Files
The files in this bundle are **design references created in HTML** (a Design Component prototype) — they show the intended look, layout, copy, and behavior. **They are not production code to copy directly.**

The task is to **recreate these designs in the target codebase's environment**. The original product spec targets **Flutter + Material 3** (with Riverpod state, Drift/SQLite local DB, Supabase sync). If you are building in that stack, follow its conventions; if a different environment already exists, use its established patterns and component libraries. Match the visuals pixel-closely but build with native widgets/components, not embedded HTML.

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, iconography, and money color-coding are all intentional. Recreate the UI faithfully. Exact hex values, sizes, and copy are given below. (Numeric values use **Bangla numerals** — ০১২৩৪৫৬৭৮৯ — throughout; the ৳ taka symbol always precedes amounts.)

## Brand & Theming (IMPORTANT)
The prototype is **theme-driven via a single brand color**. In the HTML it is exposed as a tweakable prop and applied through CSS variables, so one value recolors all app bars, primary buttons, the splash logo, segmented controls, links, and the cash hero card.

- **Brand color (default): `#0A6EB4` (ocean blue).** Derived shades used in gradients/tints:
  - `--brand` = `#0A6EB4`
  - `--brandD` (≈ brand × 0.86, gradient mid) = `#0A5D97`
  - `--brandDD` (≈ brand × 0.70, gradient end) = `#074A78`
  - `--brandL` (≈ brand lightened 24%, splash/charts) = `#3AA3D8`
- In the codebase, implement this as a **single theme/seed color** (e.g. Material 3 `ColorScheme.fromSeed` or a theme token) so it can be swapped centrally. Do **not** hardcode the blue in 57 places.
- **App name: `আরোপন`** (Aropon). Shown on the Language/splash screen and the More footer.
- The prototype also exposes `appName` and `shopName` as editable values (the shop name shown in chrome, default `করিম স্টোর`). Treat these as data, not constants.

### Money color convention (semantic — NEVER themed)
These are fixed semantics and must stay independent of the brand color:
- 🟢 **Receive / you-will-get / cash-in (পাবেন)** = green `#2E7D32`
- 🔴 **Pay / you-will-give / cash-out (দিবেন)** = red `#D32F2F`
- 🟠 **Due / warning / installment alerts** = amber `#F9A825`
- Profit (লাভ) card uses a green gradient `#1F6B27 → #2E7D32` (positive = green).

## Design Tokens

### Colors
| Token | Hex | Use |
|---|---|---|
| Brand | `#0A6EB4` | App bars, primary buttons, logo, segmented active, links |
| Brand dark / darker | `#0A5D97` / `#074A78` | Gradient stops |
| Brand light | `#3AA3D8` | Splash logo top, chart bars (positive) |
| Receive green | `#2E7D32` | পাবেন, payments received, positive amounts |
| Pay red | `#D32F2F` | দিবেন, purchases on credit, expenses, negative amounts |
| Amber | `#F9A825` | Due/kisti alerts, notification badge, "প্রো" badge |
| FAB accent | `#27A7E1 → #1F8FC6` | Center floating action button (sky-blue, white ring) |
| Surface | `#FAFAFA` | Screen background |
| Card | `#FFFFFF` | Cards/sheets |
| Ink (headings) | `#22332A` / `#1D2C23` / `#28392F` | Primary text |
| Muted text | `#9AA89E` / `#5C6F63` / `#8A988E` | Secondary/labels |
| Hairline border | `#E9EDE9` / `#E7ECE8` | Card borders, dividers |
| Bezel | `#0F1A14` | Phone frame (prototype only — not part of the app UI) |

### Typography
- **Bangla:** `Hind Siliguri` (weights 400/500/600/700) — used for all Bangla text and all numerals/amounts.
- **Latin/numeric chrome (time, "LANGUAGE" labels):** `Outfit` (400–800).
- Scale: screen titles 18–27px/700; section headers 13.5–15px/700; body 13–14px/500–600; captions/labels 10–11.5px/500–600; **hero amounts 34–46px/700**; card amounts 21–25px/700. Headings use `letter-spacing:-.5px`.

### Radius & Elevation
- Radius: cards 14–22px; tiles/icon chips 11–18px; pills/chips 11–20px; buttons 15–18px; phone screen 40px.
- Shadows are soft and low: e.g. cards `0 8px 20px -18px rgba(30,60,40,.45)`; primary buttons `0 16px 30px -14px rgba(brand,.8)`; hero `0 18px 36px -22px rgba(brand,.85)`.
- Min tap target ≥ 44px. App bars have a `0 0 22–24px 22–24px` bottom radius.

### Spacing
Screen padding 14–24px. Inter-card gap 10–14px. Grid gaps 9–11px. Generous, one-handed reach: primary actions sit at the bottom.

## Navigation Architecture
Persistent **bottom navigation** with 5 destinations + a center FAB (use `IndexedStack` to preserve tab state; FAB is `centerDocked` over a notched bar):

`[ হোম ] [ হিসাব ] ( ➕ ) [ মালামাল ] [ আরো ]`
(Home · Accounting · Quick-Add · Inventory · More)

- The center **➕ FAB** (sky-blue, 60px, white 5px ring) opens a Quick-Add action sheet: New Sale · New Purchase · Receive Payment · Pay Out · Add Expense.
- Active nav item = brand color label + icon; inactive = muted `#9AA89E`.

## Screens / Views
The 12 screens are laid out on a canvas in 4 rows. Status bar is 46px (white text on brand app bars; dark `#1A2B20` on white screens); a 120×5px home indicator sits at the bottom.

**01 · Language select (ভাষা নির্বাচন)** — White screen. Centered blue gradient logo tile (92px, store icon), app name `আরোপন` (27px/700), tagline. Two big language cards (বাংলা selected: 2px brand border + filled check; English: neutral). Sticky brand "শুরু করুন →" button. First screen before anything else; persists choice.

**02 · OTP verify (যাচাই করুন)** — Back chevron, title, masked phone (`+৮৮০ ১৭১২-৩৪৫৬৭৮` in brand). Six 58px OTP boxes (4 filled, active box = brand border). Resend timer `০:৪৫`. Brand verify button + numeric keypad. Powered by phone OTP auth.

**03 · Business setup (দোকান সেটআপ, step ১/৩)** — Brand app bar with 3-segment progress. Logo upload (dashed circle + camera). Fields: shop name (active, brand border), owner name, business-type chips (মুদি দোকান selected, ফার্মেসি/কাপড়/খাবার/অন্যান্য), district. Sticky "পরবর্তী →".

**04 · Home / Dashboard (হোম)** — Brand app bar: shop logo + `{{shopName}}` + date + sync dot + notification bell (amber badge). Scroll content in priority order: (1) **cash-in-hand hero** (large brand-gradient card, "নগদ আছে ৳ ৪২,৩৫০", today delta pill); (2) two balance cards side-by-side — 🟢 **পাবেন ৳ ১৮,২০০** / 🔴 **দিবেন ৳ ৯,৫০০**; (3) today snapshot strip (বিক্রি/ক্রয়/আদায়/খরচ, color-coded); (4) **quick-action grid 3×2** (নতুন বিক্রি, নতুন ক্রয়, টাকা আদায়, নতুন খদ্দের, খরচ, স্টক) with colorful icon chips; (5) amber **kisti alert** banner; (6) recent transactions list (icon + party + colored amount + time). Bottom nav + FAB.

**05 · Party list / Khata (খাতা)** — Brand app bar, segmented **খদ্দের / ডিলার**. Green total-receivable header card. Search field. Party rows (`PartyTile`): 46px colored initial avatar, name, last-activity, **balance colored** (green = they owe you), inline "মনে করান" (remind) action. Brand "+ নতুন" pill (bottom-right).

**06 · Party ledger page (খাতার পাতা)** — The core feature. Brand app bar: back + avatar + name + call. White balance card ("আপনি পাবেন ৳ ১,২৫০", green) + SMS / WhatsApp reminder buttons. Transaction history rows (colored dot, note, date·type, amount, running balance) — a digital khata page. **Two big bottom buttons: 🔴 দিলাম − (red) / 🟢 পেলাম + (green)** → opens amount pad.

**07 · New Sale / Amount pad (নতুন বিক্রি)** — White. Back + title. Big amount display (`৳ ৩৫০`, 46px, brand cursor). নগদ/বাকি toggle (বাকি active = brand). Selected customer card. Payment-method chips (নগদ/বিকাশ/নগদ/রকেট, each a colored dot). Calculator-style 3×4 numeric pad (large keys). Brand "সংরক্ষণ করুন · ৳ ৩৫০" button.

**08 · Cashbook (হিসাব → ক্যাশবুক)** — Brand app bar with 4 scrollable segments (ক্যাশবুক active · আয়-ব্যয় · বাকি · রিপোর্ট). Date row. Three summary chips (জমা green / খরচ red / নিট blue). Chronological entries with running balance, party, method, colored amount. Outlined **"দিন শেষের হিসাব মিলান"** (day-close) button above the bottom nav.

**09 · Reports (রিপোর্ট)** — Brand app bar + share. Range chips (এই সপ্তাহ active). **Green P&L card** (লাভ ৳ ১২,৪৫০ + বিক্রি/ক্রয়/খরচ breakdown). Daily-sales **bar chart** (7 brand-colored bars). Expense **pie** (conic: red/blue/amber/purple) + legend. Top-5 customers list. Bottom nav.

**10 · Inventory (মালামাল)** — Brand app bar with stock-value banner (৳ ৮৪,৫০০) + amber "২ পণ্যের স্টক কম". Search + filter. Product rows: colored icon thumbnail, name, qty·unit (red if low + "স্টক কম" pill), sell price. Brand "+ পণ্য" pill + bottom nav.

**11 · Loans & installments (লোন ও কিস্তি)** — Brand app bar, segmented চলমান (২) / পরিশোধিত. Loan cards: lender icon + name + type, outstanding (red), next installment, **progress bar** (paid/total + %), "কিস্তি পরিশোধ করুন" (filled brand if due today, else outlined). Dashed "+ নতুন লোন" tile.

**12 · More / Settings (আরো)** — Brand app bar with shop profile header (logo + `{{shopName}}` + owner + amber "প্রো"). Grouped lists: **ব্যবসা** (লোন ও কিস্তি [badge], রিপোর্ট, ব্যবসা শিক্ষা [নতুন], স্টাফ) and **অ্যাকাউন্ট ও সেটিংস** (ব্যাকআপ ও রিস্টোর, সেটিংস, প্রোফাইল, সাহায্য). Red "লগ আউট" + version footer (`{{appName}} · সংস্করণ ১.০`). Bottom nav.

## Interactions & Behavior
- **Record credit sale (target ≤ 10s / ≤ 3 taps + amount):** FAB → New Sale → amount → বাকি → pick customer → save → updates their ledger + পাবেন total, cash unchanged.
- **Collect + remind:** Party ledger → পেলাম → amount → balance drops → SMS/WhatsApp pre-filled Bangla reminder with name, due amount, shop name (template editable in Settings).
- **Day-close:** Cashbook → day-close → app shows expected cash → owner enters counted cash → records match/mismatch → shareable summary, locks the day.
- **Offline-first:** every action works with no network; sync silently when online (last-write-wins per row w/ `updated_at`). Never block on network.
- Segmented controls switch tabs; cards/list rows are tappable to detail; bottom sheets slide up (~260ms ease-out); toasts confirm with updated balance.
- Reminders: local notifications for kisti due (1 day before + on due), low stock, evening day-close (default 9 PM).

## State Management
Per the spec: Riverpod providers over a Drift/SQLite source-of-truth. Core entities (each carries `updatedAt` + soft-delete for sync): `Business, Party(type customer|dealer, balance derived), Product, Category, Transaction(type sale|purchase|payment_in|payment_out|expense), LineItem, Loan, Installment, DayClose, LearningItem, AppUser`. Key derived state: cash-in-hand, total পাবেন/দিবেন, per-party running balance, daily/period P&L, low-stock flags, installment schedules.

## Assets
- **Icons:** the **Aropon colorful emoji-style icon set** — 30 inline SVG icons (24×24 viewBox), multi-color flat style. Defined in the `ICONS` map inside the design file's logic. Reuse these exact SVGs (home, ledger, cash, customers, orders, grocery, inventory, garment, tag, income, expense, profit, mobilepay, wallet, savings, bell, settings, profile, book, backup, help, staff, more, etc.). No raster assets; all vector.
- **Fonts:** Hind Siliguri + Outfit (Google Fonts).
- No photographic assets — avatars are colored initial tiles; product thumbnails are icon chips.

## Files
- `DokanKhata App.dc.html` — the 12-screen hi-fi design (source of truth for layout, copy, colors, and the full `ICONS` SVG set). Open in a browser to inspect.
- `DokanKhata App (standalone).html` — self-contained offline build (fonts + assets inlined) for quick visual reference.
- `support.js` — runtime needed to open the `.dc.html` source locally.
- `Aropon Emoji Icons (standalone).html` — the full icon set reference (tap an icon to copy its SVG).
