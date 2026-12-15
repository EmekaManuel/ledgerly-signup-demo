import { describe, expect, it } from "vitest";
import { checkSignupSuccess, isSuccessUrl } from "./checker";

const base = "http://127.0.0.1:4100";
const fakeFetch = (status: number, body: unknown) =>
  (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe("isSuccessUrl", () => {
  it("accepts /welcome on the same origin, with or without trailing slash or query", () => {
    expect(isSuccessUrl(`${base}/welcome`, base)).toBe(true);
    expect(isSuccessUrl(`${base}/welcome/`, base)).toBe(true);
    expect(isSuccessUrl(`${base}/welcome?x=1`, base)).toBe(true);
  });
  it("rejects other paths, other origins and garbage", () => {
    expect(isSuccessUrl(`${base}/signup`, base)).toBe(false);
    expect(isSuccessUrl(`${base}/welcome-back`, base)).toBe(false);
    expect(isSuccessUrl(`http://evil.test/welcome`, base)).toBe(false);
    expect(isSuccessUrl(`not a url`, base)).toBe(false);
  });
});

describe("checkSignupSuccess", () => {
  it("succeeds only with URL and record", async () => {
    const r = await checkSignupSuccess({ baseUrl: base, currentUrl: `${base}/welcome`, email: "a@example.test", fetchImpl: fakeFetch(200, { exists: true }) });
    expect(r).toMatchObject({ success: true, urlOk: true, recordOk: true });
  });
  it("fails on /welcome without a record", async () => {
    const r = await checkSignupSuccess({ baseUrl: base, currentUrl: `${base}/welcome`, email: "a@example.test", fetchImpl: fakeFetch(200, { exists: false }) });
    expect(r).toMatchObject({ success: false, urlOk: true, recordOk: false });
  });
  it("fails without calling the API when the URL is wrong", async () => {
    let called = false;
    const f = (async () => {
      called = true;
      return new Response("{}");
    }) as unknown as typeof fetch;
    const r = await checkSignupSuccess({ baseUrl: base, currentUrl: `${base}/tour`, email: "a@example.test", fetchImpl: f });
    expect(r.success).toBe(false);
    expect(called).toBe(false);
  });
  it("fails closed when the lookup endpoint is unavailable", async () => {
    const r = await checkSignupSuccess({ baseUrl: base, currentUrl: `${base}/welcome`, email: "a@example.test", fetchImpl: fakeFetch(404, {}) });
    expect(r.success).toBe(false);
    expect(r.detail).toMatch(/DEMO_MODE/);
  });
});
