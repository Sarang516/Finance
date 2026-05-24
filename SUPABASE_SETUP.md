# Supabase setup — 15 minute guide

This sets up the database and Google sign-in for the Finance app.
Total time: ~15 minutes. Cost: ₹0 (free tier, indefinitely).

---

## 1. Create a Supabase project (3 min)

1. Open https://supabase.com → click **Start your project**.
2. Sign in with GitHub or Google. (Use your personal account, not Accenture's.)
3. Click **New project**.
4. Fill in:
   - **Name**: `finance` (or anything)
   - **Database password**: click **Generate a password**, then copy it somewhere safe (you won't need it for the app, but it's needed if you ever connect via SQL clients)
   - **Region**: pick the one closest to India — `South Asia (Mumbai)` is best
   - **Pricing plan**: Free
5. Click **Create new project**. Wait ~2 minutes for it to provision.

---

## 2. Run the schema (2 min)

1. In the left sidebar, click the **SQL Editor** icon (looks like `>_`).
2. Click **+ New query**.
3. Open `supabase/schema.sql` from this project in your editor, copy the whole file.
4. Paste into the Supabase SQL editor.
5. Click **Run** (or `Ctrl+Enter`).
6. You should see "Success. No rows returned." at the bottom.

To verify: in the left sidebar click **Table Editor**. You should see 6 tables: `accounts`, `categories`, `uploads`, `transactions`, `rules`, `budgets`.

---

## 3. Enable Google sign-in (5 min)

This is the fiddliest step. Two parts: configure Google, configure Supabase.

### 3a. Get a Google OAuth Client ID

1. Open https://console.cloud.google.com.
2. Top bar → **Select a project** → **New project**. Name it `finance-auth` (or reuse an existing project).
3. Left sidebar → **APIs & Services** → **OAuth consent screen**.
   - User type: **External** → Create
   - App name: `Finance`
   - User support email: your Gmail
   - Developer contact: your Gmail
   - Save and Continue through Scopes (no changes needed) and Test users
   - Add your own Gmail address as a test user, and any family member emails who'll use the app
   - Save and back to dashboard
4. Left sidebar → **APIs & Services** → **Credentials** → **+ Create Credentials** → **OAuth client ID**.
   - Application type: **Web application**
   - Name: `Finance Supabase`
   - **Authorized redirect URIs** → Add: paste your Supabase callback URL (find it in step 3b below). It looks like:
     ```
     https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback
     ```
5. Click **Create**. You'll get a **Client ID** and **Client Secret** — keep this dialog open, you need both.

### 3b. Tell Supabase about Google

1. Back in Supabase → left sidebar → **Authentication** → **Providers**.
2. Find **Google**, click to expand it.
3. **The "Callback URL (for OAuth)" shown here is what you paste into Google's redirect URIs** in step 3a.4 above. If you skipped ahead, go back, paste it into Google, save, then return here.
4. Toggle **Enable Sign in with Google** to ON.
5. Paste your **Client ID** and **Client Secret** from Google.
6. Click **Save**.

---

## 4. Get the keys for `.env.local` (2 min)

1. In Supabase → left sidebar → **Project Settings** (gear icon at the bottom) → **API**.
2. You need two values:
   - **Project URL** — looks like `https://xxxxxxxxxxx.supabase.co`
   - **Project API keys** → `anon` `public` — long JWT starting with `eyJ...`
3. Also grab the **`service_role`** key (also under Project API keys) — needed for trusted server-side operations later.
4. In your project folder, copy `.env.example` to `.env.local`:
   ```powershell
   Copy-Item .env.example .env.local
   ```
5. Open `.env.local` and paste the three values.

⚠️ **Never commit `.env.local`.** It's already in `.gitignore`. The `service_role` key bypasses RLS — treat it like a password.

---

## 5. First sign-in + seed your data (3 min)

1. Run the dev server:
   ```powershell
   npm run dev
   ```
2. Open http://localhost:3000.
3. Click sign in with Google. Use the Gmail you added as a test user in step 3a.3.
4. After signing in, go back to Supabase → **Authentication** → **Users**. You'll see your user there. **Copy the UUID** in the `id` column.
5. Open Supabase → **SQL Editor** → **+ New query**. Paste this, replacing `<YOUR_UUID>`:
   ```sql
   \set user_id '\'<YOUR_UUID>\''
   \i supabase/seed.sql
   ```
   The Supabase web SQL editor doesn't support `\set` and `\i`. Instead, open `supabase/seed.sql`, find every `:user_id`, and replace it with `'<YOUR_UUID>'::uuid` (with the quotes). Then paste and run.
6. Verify: Table Editor → `categories` should have 12 rows; `rules` should have ~40 rows.

For each additional family member:
- They sign in with their own Google account (must be added as test user in step 3a.3 first)
- Re-run the seed SQL with their UUID
- Their data is fully isolated from yours via Row Level Security — they can't see your transactions and vice versa

---

## Done

Tell me when this is working and I'll build:
- The login page + sign-out
- The upload flow (file picker → auto-detect bank → preview → save)
- The transactions list with filters
- The rules CRUD UI

## Troubleshooting

**"Invalid redirect URI" when signing in with Google**
The redirect URI in Google Cloud Console must exactly match the one Supabase shows. Including `https://`, no trailing slash. Re-check both.

**"User not allowed" or app stuck after Google sign-in**
You're not added as a test user in the Google OAuth consent screen. Add your email there and try again. Or publish the OAuth app (one-click in the consent screen) to skip the test-user list — fine for personal use.

**Seed SQL fails with "syntax error at or near \"\\\""**
The web SQL editor doesn't support psql metacommands. Use the manual replace described in step 5.5.

**RLS errors ("new row violates row-level security policy")**
You're trying to insert a row whose `user_id` doesn't match `auth.uid()`. The app handles this automatically once auth is wired up, but if you hit it in raw SQL, set `user_id` to your own UUID.
