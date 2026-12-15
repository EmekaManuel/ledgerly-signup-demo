/**
 * Deterministic success checker for the Ledgerly signup flow (exported for Estampida).
 * Success = the browser is on /welcome AND a user record exists for the persona's email.
 * No model is involved.
 */
export interface SignupCheckInput {
  /** Base URL of the variant under test, e.g. http://127.0.0.1:4100 */
  baseUrl: string;
  /** The page URL the persona's browser is on right now. */
  currentUrl: string;
  /** The fake identity email the persona typed. */
  email: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface SignupCheckResult {
  success: boolean;
  urlOk: boolean;
  recordOk: boolean;
  detail: string;
}

export const SUCCESS_PATH = "/welcome";

export function isSuccessUrl(currentUrl: string, baseUrl: string): boolean {
  try {
    const cur = new URL(currentUrl);
    const base = new URL(baseUrl);
    return cur.origin === base.origin && cur.pathname.replace(/\/+$/, "") === SUCCESS_PATH;
  } catch {
    return false;
  }
}

export async function checkSignupSuccess(input: SignupCheckInput): Promise<SignupCheckResult> {
  const urlOk = isSuccessUrl(input.currentUrl, input.baseUrl);
  if (!urlOk) return { success: false, urlOk, recordOk: false, detail: `not on ${SUCCESS_PATH}` };
  const f = input.fetchImpl ?? fetch;
  const url = new URL("/api/demo/users", input.baseUrl);
  url.searchParams.set("email", input.email.trim().toLowerCase());
  try {
    const res = await f(url, { signal: AbortSignal.timeout(input.timeoutMs ?? 5_000) });
    if (!res.ok) return { success: false, urlOk, recordOk: false, detail: `user lookup HTTP ${res.status} (is DEMO_MODE=1?)` };
    const body = (await res.json()) as { exists?: boolean };
    const recordOk = body.exists === true;
    return { success: recordOk, urlOk, recordOk, detail: recordOk ? "welcome reached and user record exists" : "on /welcome but no user record" };
  } catch (e) {
    return { success: false, urlOk, recordOk: false, detail: `user lookup failed: ${(e as Error).message}` };
  }
}

/** Demo mode only: delete test users whose email contains `match` (e.g. the run id). */
export async function resetDemoUsers(baseUrl: string, match?: string, fetchImpl: typeof fetch = fetch): Promise<number> {
  const url = new URL("/api/demo/reset", baseUrl);
  if (match) url.searchParams.set("match", match);
  const res = await fetchImpl(url, { method: "POST" });
  if (!res.ok) throw new Error(`reset failed: HTTP ${res.status}`);
  return ((await res.json()) as { deleted: number }).deleted;
}
