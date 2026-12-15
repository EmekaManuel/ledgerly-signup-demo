"use client";

import { useState, type FormEvent } from "react";
import styles from "./good.module.css";

const ROLES = ["Designer", "Developer", "Writer", "Consultant", "Photographer", "Other"];
const COUNTRIES = ["United States", "United Kingdom", "Nigeria", "Ghana", "Kenya", "Germany", "Spain", "Mexico", "India", "Other"];
const RULES = [
  { label: "At least 10 characters", test: (p: string) => p.length >= 10 },
  { label: "One uppercase letter", test: (p: string) => /[A-Z]/.test(p) },
  { label: "One number", test: (p: string) => /\d/.test(p) },
  { label: "One symbol (e.g. ! ? # @)", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

type Field = "email" | "password" | "firstName" | "lastName" | "company" | "phone" | "role" | "country";
type Values = Record<Field, string>;
const EMPTY: Values = { email: "", password: "", firstName: "", lastName: "", company: "", phone: "", role: "", country: "" };
const STEP_OF: Record<Field, 1 | 2 | 3> = { email: 1, password: 1, firstName: 2, lastName: 2, company: 2, phone: 2, role: 3, country: 3 };

/** Accepts "+1 555-010 0142", "(555) 0100", "00233 20 000 0101"; returns E.164 or the input unchanged. */
export function normalisePhone(raw: string): string {
  let p = raw.trim().replace(/[\s\-().]/g, "");
  if (p.startsWith("00")) p = `+${p.slice(2)}`;
  return p;
}

const SERVER_MESSAGES: Record<string, [Field, string]> = {
  email_invalid: ["email", "Enter an email like name@example.com."],
  email_taken: ["email", "An account with this email already exists. Log in instead."],
  password_weak: ["password", "Your password needs to meet all four rules below."],
  first_name_required: ["firstName", "Enter your first name."],
  last_name_required: ["lastName", "Enter your last name."],
  company_required: ["company", "Enter your company or your own name if you work solo."],
  phone_invalid: ["phone", "Enter your phone number with country code, e.g. +1 555 010 0142."],
};

export default function GoodSignup() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const set = (k: Field) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));

  function validate(s: 1 | 2): Partial<Record<Field, string>> {
    const e: Partial<Record<Field, string>> = {};
    if (s === 1) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = SERVER_MESSAGES.email_invalid![1];
      if (!RULES.every((r) => r.test(v.password))) e.password = SERVER_MESSAGES.password_weak![1];
    } else {
      if (!v.firstName.trim()) e.firstName = SERVER_MESSAGES.first_name_required![1];
      if (!v.lastName.trim()) e.lastName = SERVER_MESSAGES.last_name_required![1];
      if (!v.company.trim()) e.company = SERVER_MESSAGES.company_required![1];
      if (!/^\+[1-9]\d{7,14}$/.test(normalisePhone(v.phone))) e.phone = SERVER_MESSAGES.phone_invalid![1];
    }
    return e;
  }

  async function submit() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, phone: normalisePhone(v.phone) }),
      });
      const data = (await res.json()) as { ok: boolean; code?: string };
      if (data.ok) {
        window.location.href = "/welcome";
        return;
      }
      const mapped = data.code ? SERVER_MESSAGES[data.code] : undefined;
      if (mapped) {
        setErrors({ [mapped[0]]: mapped[1] });
        setStep(STEP_OF[mapped[0]]);
      } else {
        setErrors({ email: "We couldn't create your account. Check your connection and try again." });
        setStep(1);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (step === 3) return void submit();
    const errs = validate(step);
    setErrors(errs);
    if (Object.keys(errs).length === 0) setStep(step === 1 ? 2 : 3);
  }

  const input = (k: Field, label: string, props: Record<string, string> = {}, hint?: string) => (
    <div className={styles.field}>
      <label htmlFor={k}>{label}</label>
      {hint && (
        <span className={styles.hint} id={`${k}-hint`}>
          {hint}
        </span>
      )}
      <input
        id={k}
        name={k}
        value={v[k]}
        onChange={set(k)}
        aria-invalid={errors[k] ? "true" : "false"}
        aria-describedby={[hint ? `${k}-hint` : "", errors[k] ? `${k}-error` : ""].join(" ").trim() || undefined}
        {...props}
      />
      {errors[k] && (
        <span className={styles.fieldError} id={`${k}-error`} role="alert">
          {errors[k]}
        </span>
      )}
    </div>
  );

  return (
    <main className={styles.page}>
      <p className={styles.progress}>Step {step} of 3</p>
      <h1 className={styles.title}>{step === 1 ? "Create your account" : step === 2 ? "About you" : "Optional details"}</h1>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {step === 1 && (
          <>
            {input("email", "Email", { type: "email", autoComplete: "email" })}
            <div className={styles.field}>
              <label htmlFor="password">Password</label>
              <ul className={styles.rules} id="password-rules">
                {RULES.map((r) => (
                  <li key={r.label} className={r.test(v.password) ? styles.ruleOk : styles.ruleTodo}>
                    {r.test(v.password) ? "✓" : "○"} {r.label}
                  </li>
                ))}
              </ul>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={v.password}
                onChange={set("password")}
                aria-describedby="password-rules"
                aria-invalid={errors.password ? "true" : "false"}
              />
              {errors.password && (
                <span className={styles.fieldError} role="alert">
                  {errors.password}
                </span>
              )}
            </div>
          </>
        )}
        {step === 2 && (
          <>
            {input("firstName", "First name", { autoComplete: "given-name" })}
            {input("lastName", "Last name", { autoComplete: "family-name" })}
            {input("company", "Company (required)", { autoComplete: "organization" }, "Working solo? Use your own name.")}
            {input("phone", "Phone number", { type: "tel", autoComplete: "tel" }, "Include your country code, e.g. +1 555 010 0142.")}
          </>
        )}
        {step === 3 && (
          <>
            <div className={styles.field}>
              <label htmlFor="role">
                Role <span className={styles.optional}>(optional)</span>
              </label>
              <select id="role" name="role" value={v.role} onChange={set("role")}>
                <option value="">Choose…</option>
                {ROLES.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="country">
                Country <span className={styles.optional}>(optional)</span>
              </label>
              <select id="country" name="country" value={v.country} onChange={set("country")}>
                <option value="">Choose…</option>
                {COUNTRIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </>
        )}
        <div className={styles.actions}>
          <button type="submit" className={`btn ${styles.primary}`} disabled={submitting}>
            {step === 3 ? "Create account" : "Continue"}
          </button>
          {step > 1 && (
            <button type="button" className={styles.linkButton} onClick={() => setStep(step === 3 ? 2 : 1)}>
              Back
            </button>
          )}
        </div>
      </form>
    </main>
  );
}
