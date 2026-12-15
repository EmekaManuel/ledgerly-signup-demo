import { describe, expect, it } from "vitest";
import { PASSWORD_RULES, validateSignup } from "./validation";

const good = {
  firstName: "Dana",
  lastName: "Okafor",
  email: "Dana.Okafor@example.test",
  phone: "+15550142",
  company: "Okafor Studio",
  password: "Ledger!2026",
};

describe("validateSignup (the backend contract variants must respect)", () => {
  it("accepts a complete, valid signup and normalises email", () => {
    const r = validateSignup(good);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value.email).toBe("dana.okafor@example.test");
  });
  it.each([
    [{ firstName: "" }, "first_name_required"],
    [{ lastName: " " }, "last_name_required"],
    [{ email: "dana" }, "email_invalid"],
    [{ phone: "+1 555 0142" }, "phone_invalid"],
    [{ phone: "5550142" }, "phone_invalid"],
    [{ company: "" }, "company_required"],
    [{ password: "ledger2026" }, "password_weak"],
  ])("rejects %j with %s", (patch, code) => {
    const r = validateSignup({ ...good, ...patch });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe(code);
  });
  it("role and country are optional", () => {
    expect(validateSignup({ ...good, role: "", country: undefined }).ok).toBe(true);
  });
  it("has four password rules", () => {
    expect(PASSWORD_RULES).toHaveLength(4);
  });
});
