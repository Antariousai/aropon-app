# Aropon App (DokanKhata RN)

Bangla-first, offline-first shop ledger mobile app built with **Expo 56 + Supabase + SQLite sync**.

## Structure

```
aropon-app/
├── design_handoff_dokankhata_app/   # 12-screen design reference
├── aropon-rn/                      # Expo React Native app
│   ├── app/                        # expo-router screens (auth + 5-tab FAB)
│   ├── components/                 # UI kit, icons, nav
│   ├── lib/                        # supabase, db, sync, mock repos
│   └── types/schema.ts             # Shared contract (Postgres + SQLite)
└── supabase/
    ├── migrations/001_aropon_core.sql
    └── functions/send-sms-hook/    # BulkSMSBD OTP hook
```

## Quick start

```bash
cd aropon-rn
cp .env.example .env   # or use provided local .env
npm install
npx expo start
```

Typecheck:

```bash
npm run typecheck
```

## Manual Supabase Dashboard steps

> **CLI 403?** If `supabase link` fails with “access denied”, the logged-in CLI account does not own project `fftblzhaxcoitlyfeznq`. Run `supabase login` with the Antarious org account, or skip CLI and use the **SQL Editor** + **Dashboard hooks** steps below.

These cannot be fully automated — complete before live OTP works:

### 1. Enable Phone Auth
- Dashboard → **Authentication** → **Providers** → **Phone** → Enable
- Set OTP length to **6**

### 2. Deploy SMS Hook
```bash
cd supabase
supabase link --project-ref fftblzhaxcoitlyfeznq
supabase functions deploy send-sms-hook
supabase secrets set BULKSMSBD_API_KEY=your-key
supabase secrets set BULKSMSBD_SENDER_ID=8809648909144
supabase secrets set SEND_SMS_HOOK_SECRET=<from Auth → Hooks → Send SMS>
```

### 3. Configure Send SMS Hook
- Dashboard → **Authentication** → **Hooks** → **Send SMS**
- Hook URL: `https://fftblzhaxcoitlyfeznq.supabase.co/functions/v1/send-sms-hook`
- Copy the generated secret into `SEND_SMS_HOOK_SECRET`

### 4. Apply database migration
If not applied via CLI/MCP:
```bash
supabase db push
```
Or paste `supabase/migrations/001_aropon_core.sql` in SQL Editor.

### 5. Storage
Migration creates `business-logos` bucket. Verify in **Storage** → bucket is public for reads.

## Screens (12)

| # | Screen | Route |
|---|--------|-------|
| 01 | Language | `/(auth)/language` |
| 02 | OTP | `/(auth)/otp` |
| 03 | Business setup | `/(auth)/business-setup` |
| 04 | Home | `/(tabs)/` |
| 05 | Party list | `/(tabs)/khata` |
| 06 | Party ledger | `/(tabs)/khata/[id]` |
| 07 | New sale / amount pad | `/transaction/sale` |
| 08 | Cashbook | `/(tabs)/accounting` |
| 09 | Reports | `/(tabs)/accounting` (রিপোর্ট tab) |
| 10 | Inventory | `/(tabs)/inventory` |
| 11 | Loans | `/(tabs)/more` → লোন ও কিস্তি |
| 12 | More / Settings | `/(tabs)/more` |

## E2E test checklist (Stream K)

1. Splash → language → phone OTP → SMS (BulkSMSBD code 202)
2. Business setup → row in `businesses`
3. Credit sale offline → airplane mode off → sync to Supabase
4. Party balance = ledger sum
5. Day-close locks date
6. Bengali ≥16px; ৳ + Bengali digits everywhere
7. Full 12-screen Android walkthrough

## Credentials

Never commit `.env` files. Use `.env.example` templates.

- `aropon-rn/.env` — `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `supabase/.env` — service role + BulkSMSBD keys (CLI/deploy only)

## Brand

- Primary: `#0A6EB4`
- Receive: `#2E7D32` · Pay: `#D32F2F` · Amber: `#F9A825`
- Fonts: Noto Sans Bengali, Be Vietnam Pro, Atkinson Hyperlegible
