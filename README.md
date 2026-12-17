# For Me With Love · habit tracker

Goals → habits → daily check-ins. Every habit belongs to a goal, every habit has a streak,
and a goal's "achieved %" comes from check-ins done, not from days passed.

## Run it on your computer

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit + screen tests
```

## How the numbers work

- **Streak**: days in a row a habit was ticked. Today not ticked yet doesn't break it; it breaks when a day ends unticked.
- **Goal achieved %**: check-ins done ÷ check-ins needed for the whole goal
  (number of habits × goal days; a habit added mid-goal counts from the day it was added).
- **On track %**: check-ins done ÷ check-ins that were due up to today.

## Cloud sync (Supabase)

1. Create a free project at supabase.com.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. Project Settings → API: copy the Project URL and anon key into `.env.local`
   (see `.env.example`).
4. Optional: Authentication → Sign In / Providers → Email → turn off "Confirm email"
   so new accounts can sign in straight away.
5. Rebuild. The **Me** tab now shows sign-in. Data stays on the phone and syncs when online.

## Android app (Android 7 and up, incl. Android 8.1 / ColorOS 5)

Built with Capacitor 8 (minSdk 24, targetSdk 36).

**Option A, Android Studio (on this PC):**
1. Install Android Studio (it brings the SDK and Java 21).
2. `npm run android:sync` then `npm run android:open`.
3. Build → Build App Bundle(s) / APK(s) → Build APK(s). Copy `app-debug.apk` to the phone and install
   (allow "Install unknown apps" for your file manager).
   Or plug the phone in with USB debugging on and press Run.

**Option B, GitHub:** push this repo to GitHub. `.github/workflows/android-apk.yml` builds the APK on every
push to `main`; download it from the Actions run → Artifacts. Add `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` as repository secrets for cloud sync.

After every web change: `npm run android:sync` and rebuild.

**ColorOS tip:** for reminders to fire reliably, open Settings → Battery → For Me With Love →
allow background running, and turn on auto-launch in Phone Manager → Privacy permissions → Startup manager.

## PWA

The web build is still an installable PWA (Chrome → ⋮ → Add to Home screen). In the PWA,
reminders only fire while it's open; the Android app schedules them properly.
