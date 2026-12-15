"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./signup.module.css";

const ROLES = ["Designer", "Developer", "Writer", "Consultant", "Photographer", "Other"];
const COUNTRIES = ["United States", "United Kingdom", "Nigeria", "Ghana", "Kenya", "Germany", "Spain", "Mexico", "India", "Other"];
const PASSWORD_RULES = ["At least 10 characters", "One uppercase letter", "One number", "One symbol (e.g. ! ? # @)"];

const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldKey = "firstName" | "lastName" | "email" | "phone" | "company" | "role" | "country" | "password" | "confirm";
type Values = Record<FieldKey, string>;
type Errors = Partial<Record<FieldKey, string>>;

const EMPTY: Values = { firstName: "", lastName: "", email: "", phone: "", company: "", role: "", country: "", password: "", confirm: "" };

const FIELD_ORDER: FieldKey[] = ["firstName", "lastName", "email", "phone", "company", "role", "country", "password", "confirm"];

const MESSAGES: Record<string, string> = {
  first_name_required: "Enter your first name.",
  last_name_required: "Enter your last name.",
  email_invalid: "Enter an email address like name@example.com.",
  email_taken: "An account with this email already exists. Use a different email or sign in instead.",
  phone_invalid: "Enter your phone with country code, e.g. +15551234567 — no spaces or dashes.",
  company_required: "Enter your company name. If you freelance, your own name is fine.",
  password_weak: "Your password doesn't meet the requirements below.",
  confirm_mismatch: "Passwords don't match.",
};

const CODE_FIELD: Record<string, FieldKey> = {
  first_name_required: "firstName",
  last_name_required: "lastName",
  email_invalid: "email",
  email_taken: "email",
  phone_invalid: "phone",
  company_required: "company",
  password_weak: "password",
};

const HINTS: Partial<Record<FieldKey, string>> = {
  phone: "Include your country code, e.g. +15551234567. No spaces or dashes.",
  company: "Used on your invoices — you can change it later",
};

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (!values.firstName.trim()) errors.firstName = MESSAGES.first_name_required;
  if (!values.lastName.trim()) errors.lastName = MESSAGES.last_name_required;
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = MESSAGES.email_invalid;
  if (!PHONE_PATTERN.test(values.phone.trim())) errors.phone = MESSAGES.phone_invalid;
  if (!values.company.trim()) errors.company = MESSAGES.company_required;
  if (values.password !== values.confirm) errors.confirm = MESSAGES.confirm_mismatch;
  return errors;
}

function isFieldKey(v: unknown): v is FieldKey {
  return typeof v === "string" && (FIELD_ORDER as string[]).includes(v);
}

export default function SignupForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [focusRequest, setFocusRequest] = useState<{ key: FieldKey; n: number } | null>(null);
  const counter = useRef(0);

  useEffect(() => {
    if (!focusRequest) return;
    const el = document.getElementById(focusRequest.key);
    if (el) el.focus();
  }, [focusRequest]);

  const set = (k: FieldKey) => (e: { target: { value: string } }) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [k]: value }));
    setErrors((prev) => {
      if (!prev[k]) return prev;
      const next = { ...prev };
      delete next[k];
      return next;
    });
  };

  function showErrors(next: Errors) {
    setErrors(next);
    const first = FIELD_ORDER.find((k) => next[k]);
    if (first) {
      counter.current += 1;
      setFocusRequest({ key: first, n: counter.current });
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const clientErrors = validate(values);
    if (Object.keys(clientErrors).length > 0) {
      showErrors(clientErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, phone: values.phone.trim(), confirm: undefined }),
      });
      const data = (await res.json()) as { ok: boolean; code?: string; field?: string | null };
      if (data.ok) {
        window.location.href = "/welcome";
        return;
      }
      const code = data.code ?? "";
      const field: FieldKey | undefined = isFieldKey(data.field) ? data.field : CODE_FIELD[code];
      if (code === "password_weak") setShowRules(true);
      if (field && MESSAGES[code]) {
        showErrors({ [field]: MESSAGES[code] });
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } catch {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const describedBy = (k: FieldKey, extra?: string) => {
    const ids: string[] = [];
    if (HINTS[k]) ids.push(`${k}-hint`);
    if (extra) ids.push(extra);
    if (errors[k]) ids.push(`${k}-error`);
    return ids.length ? ids.join(" ") : undefined;
  };

  const inputProps = (k: FieldKey, extra?: string) => ({
    id: k,
    name: k,
    value: values[k],
    onChange: set(k),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": describedBy(k, extra),
  });

  const fieldClass = (k: FieldKey) => (errors[k] ? `${styles.field} ${styles.invalid}` : styles.field);

  const hint = (k: FieldKey) =>
    HINTS[k] ? (
      <p id={`${k}-hint`} className={styles.hint}>
        {HINTS[k]}
      </p>
    ) : null;

  const fieldError = (k: FieldKey) =>
    errors[k] ? (
      <p id={`${k}-error`} className={styles.fieldError}>
        {errors[k]}
      </p>
    ) : null;

  const errorCount = Object.keys(errors).length;

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {formError && (
        <div className={styles.error} role="alert">
          {formError}
        </div>
      )}
      <div className={styles.srOnly} role="status" aria-live="polite">
        {errorCount > 0 ? `${errorCount} field${errorCount > 1 ? "s need" : " needs"} attention.` : ""}
      </div>
      <p className={styles.hint}>Fields marked * are required.</p>
      <h2 className={styles.sectionTitle}>Tell us about you</h2>
      <div className={fieldClass("firstName")}>
        <label htmlFor="firstName">First name *</label>
        <input {...inputProps("firstName")} autoComplete="given-name" />
        {fieldError("firstName")}
      </div>
      <div className={fieldClass("lastName")}>
        <label htmlFor="lastName">Last name *</label>
        <input {...inputProps("lastName")} autoComplete="family-name" />
        {fieldError("lastName")}
      </div>
      <div className={fieldClass("email")}>
        <label htmlFor="email">Work email *</label>
        <input {...inputProps("email")} type="email" inputMode="email" autoComplete="email" />
        {fieldError("email")}
      </div>
      <div className={fieldClass("phone")}>
        <label htmlFor="phone">Phone *</label>
        {hint("phone")}
        <input {...inputProps("phone")} type="tel" inputMode="tel" placeholder="+15551234567" autoComplete="tel" />
        {fieldError("phone")}
      </div>
      <div className={fieldClass("company")}>
        <label htmlFor="company">Company *</label>
        {hint("company")}
        <input {...inputProps("company")} autoComplete="organization" />
        {fieldError("company")}
      </div>
      <div className={styles.field}>
        <label htmlFor="role">Role</label>
        <select id="role" name="role" value={values.role} onChange={set("role")}>
          <option value="">Choose…</option>
          {ROLES.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor="country">Country</label>
        <select id="country" name="country" value={values.country} onChange={set("country")}>
          <option value="">Choose…</option>
          {COUNTRIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <h2 className={styles.sectionTitle}>Secure your account</h2>
      <div className={fieldClass("password")}>
        <label htmlFor="password">Password *</label>
        <input {...inputProps("password", showRules ? "password-rules" : undefined)} type="password" autoComplete="new-password" />
        {fieldError("password")}
        {showRules && (
          <ul id="password-rules" className={styles.rules}>
            {PASSWORD_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
      </div>
      <div className={fieldClass("confirm")}>
        <label htmlFor="confirm">Confirm password *</label>
        <input {...inputProps("confirm")} type="password" autoComplete="new-password" />
        {fieldError("confirm")}
      </div>
      <p className={styles.terms}>
        By continuing you agree to Ledgerly&apos;s Terms of Service and acknowledge our Privacy Policy. We may contact you about
        your account and product updates. You can change your communication preferences at any time from your settings.
      </p>
      <div className={styles.actions}>
        <button type="button" className="btn" onClick={() => (window.location.href = "/tour")}>
          Skip
        </button>
        <button type="submit" className="btn secondary" disabled={submitting}>
          {submitting ? "Creating…" : "Next"}
        </button>
      </div>
    </form>
  );
}
