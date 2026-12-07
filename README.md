# ORIN TRAVELS

**অরিন এখন হাতের মুঠোয়।** A mobile-first Bangladesh bus-booking application shell with Firebase Authentication, Firestore and callable Cloud Functions foundations.

## What's in this repository

- Responsive, branded web app at `index.html` (Android-friendly/PWA-ready layout), with Home, Routes, My Tickets, Counters, Profile, OTP/email/Google sign-in flows, counter search, route search and admin-review UI.
- 11 requested Dhaka-origin destinations and separately pending return-fare approval state; the supplied exact fare amounts are initialized as **pending**, not advertised as official. Distance, duration, schedules, registration numbers, staff, GPS locations, support phone, merchant accounts and payment confirmations are not fabricated.
- 36 counter directory records with the supplied contact details, all marked pending phone verification.
- Supplied fleet model/capacity records encoded in the product requirements; unverified seat counts remain unknown.
- Firestore rules deny client writes to protected catalog, booking and payment records. Callable functions handle administrator actions, transactional seat holds, and administrator-recorded verified payments.

## Setup

1. Create a Firebase project and register a Web app. Enable Firestore, Authentication (Email/Password, Google, and Phone as desired), and Cloud Functions. Configure authorized domains, billing, region and abuse protections.
2. Copy `firebase-config.example.js` to `firebase-config.js` (do not commit secrets) and set `window.ORIN_FIREBASE_CONFIG` to the Firebase web config. The provided `.gitignore` excludes the real config.
3. Install Firebase CLI, sign in, select your project and deploy rules/functions: `firebase use <project-id>` then `firebase deploy --only firestore:rules,functions`. Functions use `asia-south1`; align client and deployment region if needed.
4. Bootstrap the first administrator securely: create/sign in that user's Firebase Authentication account, set `ADMIN_INIT_PASSWORD` with `firebase functions:secrets:set ADMIN_INIT_PASSWORD`, then call `adminLoginWithCredentials` from a trusted one-time bootstrap/admin utility with username `ORIN_ADMIN` and the secret value. The function promotes only the authenticated caller. Remove/rotate the bootstrap secret after setup, and manage future roles only through audited, restricted admin operations. Do not put admin credentials in browser source.
5. Create approved buses and schedules in the admin workflow only after operator-provided details are verified. Seed counter/route records from the UI/backend as appropriate; all fare proposals and contact numbers begin pending. Add separately approved return fares.
6. Serve the repository over HTTPS (Firebase Hosting or another static host). A local file URL is not sufficient for Firebase Auth, OTP or service workers.

## External integrations still required for production

Payment gateways are deliberately **not simulated**. Obtain authorized merchant accounts and API credentials for bKash, Nagad, Rocket, and/or SSLCommerz. Implement provider-specific server-to-server payment creation, signed callback/webhook verification, idempotency, reconciliation and refunds; store credentials only in Firebase Secret Manager. The `recordVerifiedPayment` callable is a restricted administrative reconciliation primitive, not a payment provider integration and must not be used as a substitute for verified webhooks. Production tickets should be issued only after provider verification.

Live GPS requires installed/authorized vehicle GPS devices or a contracted tracking API with documented consent and access. No synthetic location is shown. QR/PDF tickets, downloadable ticket templates, production refund handling, push notifications, rate limits, seat-hold cleanup, backup policy/restore testing, monitoring, privacy/terms, and full admin CRUD/reporting require operator-approved requirements and deployment validation before launch. The current seat reservation callable uses Firestore transactions to prevent concurrent seat claims; held seats expire after ten minutes but an expiry cleanup job should be deployed before production.

## Data verification notes

The contact directory contains the phone numbers supplied in the project brief; every number is labeled pending and call links are withheld until admin verification. The supplied fares are stored in the initial client catalog as pending proposals; replace these seeds with Firestore records before launch. Route approval must be preceded by verification of route direction, intermediate stops and fare. Do not add estimated distances, durations, departure times, actual bus registration numbers or employee details without authoritative operator data.

## Testing checklist

- Add Firebase config and test email/password, password reset, Google and OTP flows on authorized HTTPS domains.
- Verify Firestore rules with the Emulator Suite: unauthenticated writes, passenger catalog writes, cross-user booking reads and client payment writes must fail.
- Test two authenticated clients attempting the same seat concurrently; only one hold should succeed. Test expiry/release and payment callback idempotency after the production webhook flow is implemented.
- Verify each route/fare/contact is invisible as confirmed until an authorized admin verifies it; test active schedule availability, cancellations, refund states and keyboard/mobile accessibility.
- Run a security review, privacy review, load tests, backups/restore, Android WebView/device checks and real merchant/GPS sandbox-to-production certification before public release.
