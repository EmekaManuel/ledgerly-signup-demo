> **Demo target for [Mil Futuros](https://github.com/EmekaManuel/mil-futuros).** A small Next.js app whose signup page is deliberately confusing, so AI test users have something real to struggle with. All data is fake. Not a real product.

# Ledgerly (demo target)

"Invoices for freelancers." A small Next.js product whose signup flow loses people for real reasons. It is Mil Futuros' default demo target.

## The weak signup (`/signup`, the baseline)

1. **9 fields on one screen:** first name, last name, work email, phone, company, role, country, password, confirm password.
2. **Password rules are shown only after a failed submit** (10+ chars, uppercase, number, symbol).
3. **Ambiguous "Skip" and "Next":** Skip is the filled, prominent button and leaves the flow for `/tour` without an account. Next (outlined) submits.
4. **The primary button is below the fold** on a 390×844 viewport (an intro, benefits and 9 fields come first).
5. **A vague error:** a phone number with spaces (`+1 555 0142`) gets "Something went wrong. Please try again." The API only accepts E.164 (`+15550142`).
6. **A required field isn't marked:** Company is required but has no `*`. Other errors are also unclear ("Invalid input.", "Please check the form."), and all errors appear at the top of the form, away from the button.

It is bad, not broken: a careful user completes it (see `tests/signup.spec.ts`).

## Success checker

`checker.ts` (exported as `@mil/demo-app/checker`): **success = the URL path is `/welcome` on the variant's origin AND a user record exists for the persona's email.** It is deterministic and never asks a model. The record lookup uses `GET /api/demo/users?email=` (demo mode only).

## Futuro allowlist

Futuro may only change files matching:

```
demo-app/app/signup/**
demo-app/components/signup/**
```

Everything else is off limits to variants. That includes the signup API (`app/api/signup`, `lib/validation.ts`), the store, the checker, the proxy and the known-good reference. Variants have to fix the UI against a fixed backend contract, as a real frontend team would.

## Known-good reference (calibration)

`reference-good/` and `app/reference-good/` hold a 3-step signup: email and password with the rules shown up front and checked live; then name, company (marked required) and phone (with a format hint and normalisation of spaces and dashes); then optional role and country. Field errors are specific and inline, and the primary button is sticky on mobile.

It lives outside the allowlist, so Futuro never sees it. Start the app with `LEDGERLY_SIGNUP=reference-good` and `/signup` serves the reference through `proxy.ts`; in any other mode the reference route returns 404.

## Running

| Env var | Meaning |
| --- | --- |
| `DEMO_MODE=1` | Enables `/api/demo/users` (checker lookup) and `POST /api/demo/reset?match=<run id>` |
| `DEMO_DB_PATH` | SQLite file (default `.data/ledgerly.db`); use one per running variant |
| `LEDGERLY_SIGNUP=reference-good` | Serve the known-good reference at `/signup` |

```bash
pnpm --filter @mil/demo-app build
DEMO_MODE=1 pnpm --filter @mil/demo-app start                                  # baseline on :4000
DEMO_MODE=1 LEDGERLY_SIGNUP=reference-good DEMO_DB_PATH=.data/ref.db \
  pnpm --filter @mil/demo-app exec next start -p 4001                           # reference on :4001
pnpm --filter @mil/demo-app test:e2e                                             # Playwright: both versions
```

Seed data: three users (`*@example.test`) are created on first start. Reset deletes only non-seed users. All data is fake.
