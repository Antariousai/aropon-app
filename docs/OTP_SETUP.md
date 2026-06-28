# OTP setup checklist (Aropon)

If you are **stuck at OTP** (no SMS, or verify fails), work through this list.

## Root cause we detected

The deployed `send-sms-hook` returns **500 Server misconfigured** when secrets are missing.
OTP cannot be delivered until secrets + hook URL are configured.

Test (should NOT return `"Server misconfigured"` after fix):

```bash
curl -s -X POST "https://fftblzhaxcoitlyfeznq.supabase.co/functions/v1/send-sms-hook" \
  -H "Content-Type: application/json" -d '{}'
```

- **404** → function not deployed  
- **500 + Server misconfigured** → missing secrets  
- **401** → hook exists, secrets OK, bad signature (expected for empty body)

---

## 1. Enable Phone auth

Dashboard → **Authentication** → **Providers** → **Phone** → Enable  
OTP length: **6**

---

## 2. Create Send SMS hook (HTTPS, not Postgres)

Dashboard → **Authentication** → **Hooks** → **Send SMS**

| Field | Value |
|--------|--------|
| Enable | ON |
| Type | **HTTPS** |
| URL | `https://fftblzhaxcoitlyfeznq.supabase.co/functions/v1/send-sms-hook` |

Copy the **hook secret** (starts with `v1,whsec_...`).v1,whsec_61A/LT4OGcGLk+5gwQie1+n354ZGj5xQXamIFKU/zjv7m6+QG4DVyG8MUyjO9wV9jT20uDC6ICRwt89bU

---

## 3. Deploy function + set secrets

```bash
cd supabase
supabase link --project-ref fftblzhaxcoitlyfeznq

supabase functions deploy send-sms-hook

supabase secrets set BULKSMSBD_API_KEY=2rDxGXMmTDp7tEAD9hVH
supabase secrets set BULKSMSBD_SENDER_ID=8809648909144
supabase secrets set SEND_SMS_HOOK_SECRET="v1,whsec_PASTE_FROM_DASHBOARD"
```

Add `SEND_SMS_HOOK_SECRET=...` to `supabase/.env` for your records (gitignored).

Redeploy after setting secrets:

```bash
supabase functions deploy send-sms-hook
```

---

## 4. Test BulkSMSBD directly

```bash
curl -G "http://bulksmsbd.net/api/smsapi" \
  --data-urlencode "api_key=2rDxGXMmTDp7tEAD9hVH" \
  --data-urlencode "type=text" \
  --data-urlencode "number=8801XXXXXXXXX" \
  --data-urlencode "senderid=8809648909144" \
  --data-urlencode "message=আরোপন OTP হলো 123456"
```

Expect response code **202** in body. If **1002**, sender ID is wrong. If **1007**, low balance.

---

## 5. Test in app

```bash
cd aropon-rn
npx expo start --android --clear
```

Use a **real BD mobile number**. Web uses mock repo; **use Android** for full OTP + SQLite flow.

Check hook logs: Dashboard → **Edge Functions** → `send-sms-hook` → **Logs**

---

## Demo user (username + password login)

Seed a fully registered demo shop owner (phone OTP already verified):

```bash
cd aropon-rn
npm run seed:demo
```

Requires `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `supabase/.env`.

| Field | Value |
|--------|--------|
| Username | `karimstore` |
| Password | `demo1234` |
| Phone | `+8801700000000` (confirmed) |

In `aropon-rn/.env` set `EXPO_PUBLIC_DEV_BYPASS_OTP=false` so the **login screen** appears instead of mock auto-login. Restart: `npx expo start --clear`.

The login screen shows a **ডেমো** chip in dev builds — tap to fill credentials.

---

## Dev: skip login entirely (design preview)

When `EXPO_PUBLIC_DEV_BYPASS_OTP=true` in `aropon-rn/.env` and running a **dev build** (`__DEV__`):

- App opens **directly on the home tabs** (no language / phone / OTP)
- Uses **mock shop data** (করিম স্টোর, sample parties, transactions, inventory)
- No Supabase or SMS required

Restart: `npx expo start --clear`

Set `EXPO_PUBLIC_DEV_BYPASS_OTP=false` before production release.

---

## Username + password login (returning users)

- **Login:** `/(auth)/login` — username + password  
- **Signup (first time):** phone OTP → set username/password → business setup  
- Apply migration `supabase/migrations/002_add_username.sql`  
- Dashboard → **Authentication** → **Providers** → **Email** → Enable  
- Disable **Confirm email** (internal addresses use `@accounts.aropon.app`)  
- OTP is only used during **new account registration**, not daily login

---

## App-side fixes already applied

- Bangla error messages for SMS/hook failures  
- OTP keypad sends ASCII digits (fixes verify mismatch)  
- BulkSMSBD POST + JSON response parsing in edge function  
