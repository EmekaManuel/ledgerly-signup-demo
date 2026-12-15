/** Server-side signup contract. This is the "backend": Futuro variants can't change it, only the UI. */
export interface SignupInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  role?: string | null;
  country?: string | null;
  password: string;
}

export type SignupErrorCode =
  | "first_name_required"
  | "last_name_required"
  | "email_invalid"
  | "email_taken"
  | "phone_invalid"
  | "company_required"
  | "password_weak";

export const PASSWORD_RULES = [
  { id: "length", label: "At least 10 characters", test: (p: string) => p.length >= 10 },
  { id: "upper", label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { id: "number", label: "One number", test: (p: string) => /\d/.test(p) },
  { id: "symbol", label: "One symbol (e.g. ! ? # @)", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
] as const;

/** E.164 only: a plus sign and 8–15 digits, no spaces or dashes. */
export const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignup(input: Partial<SignupInput>): { ok: true; value: SignupInput } | { ok: false; field: keyof SignupInput; code: SignupErrorCode } {
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const value: SignupInput = {
    firstName: s(input.firstName),
    lastName: s(input.lastName),
    email: s(input.email).toLowerCase(),
    phone: s(input.phone),
    company: s(input.company),
    role: s(input.role) || null,
    country: s(input.country) || null,
    password: typeof input.password === "string" ? input.password : "",
  };
  if (!value.firstName) return { ok: false, field: "firstName", code: "first_name_required" };
  if (!value.lastName) return { ok: false, field: "lastName", code: "last_name_required" };
  if (!EMAIL_PATTERN.test(value.email)) return { ok: false, field: "email", code: "email_invalid" };
  if (!PHONE_PATTERN.test(value.phone)) return { ok: false, field: "phone", code: "phone_invalid" };
  if (!value.company) return { ok: false, field: "company", code: "company_required" };
  if (!PASSWORD_RULES.every((r) => r.test(value.password))) return { ok: false, field: "password", code: "password_weak" };
  return { ok: true, value };
}
