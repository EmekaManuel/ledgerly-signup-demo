"use client";

import { useState, type FormEvent } from "react";
import styles from "./signup.module.css";

const ROLES = ["Designer", "Developer", "Writer", "Consultant", "Photographer", "Other"];
const COUNTRIES = ["United States", "United Kingdom", "Nigeria", "Ghana", "Kenya", "Germany", "Spain", "Mexico", "India", "Other"];
const PASSWORD_RULES = ["At least 10 characters", "One uppercase letter", "One number", "One symbol (e.g. ! ? # @)"];

type Values = Record<
  "firstName" | "lastName" | "email" | "phone" | "company" | "role" | "country" | "password" | "confirm",
  string
>;

const EMPTY: Values = { firstName: "", lastName: "", email: "", phone: "", company: "", role: "", country: "", password: "", confirm: "" };

export default function SignupForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (values.password !== values.confirm) {
      setError("Please check the form.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, confirm: undefined }),
      });
      const data = (await res.json()) as { ok: boolean; code?: string };
      if (data.ok) {
        window.location.href = "/welcome";
        return;
      }
      if (data.code === "password_weak") {
        setShowRules(true);
        setError("Password doesn't meet requirements.");
      } else if (data.code === "company_required" || data.code?.endsWith("_required")) {
        setError("Please fill in all required fields.");
      } else if (data.code === "email_taken" || data.code === "email_invalid") {
        setError("Invalid input.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      {error && (
        <div className={styles.error} role="alert">
          {error}
        </div>
      )}
      <h2 className={styles.sectionTitle}>Tell us about you</h2>
      <div className={styles.field}>
        <label htmlFor="firstName">First name *</label>
        <input id="firstName" name="firstName" autoComplete="given-name" value={values.firstName} onChange={set("firstName")} />
      </div>
      <div className={styles.field}>
        <label htmlFor="lastName">Last name *</label>
        <input id="lastName" name="lastName" autoComplete="family-name" value={values.lastName} onChange={set("lastName")} />
      </div>
      <div className={styles.field}>
        <label htmlFor="email">Work email *</label>
        <input id="email" name="email" type="email" autoComplete="email" value={values.email} onChange={set("email")} />
      </div>
      <div className={styles.field}>
        <label htmlFor="phone">Phone *</label>
        <input id="phone" name="phone" type="tel" placeholder="Phone" autoComplete="tel" value={values.phone} onChange={set("phone")} />
      </div>
      <div className={styles.field}>
        <label htmlFor="company">Company</label>
        <input id="company" name="company" autoComplete="organization" value={values.company} onChange={set("company")} />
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
      <div className={styles.field}>
        <label htmlFor="password">Password *</label>
        <input id="password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={set("password")} />
        {showRules && (
          <ul className={styles.rules}>
            {PASSWORD_RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
      </div>
      <div className={styles.field}>
        <label htmlFor="confirm">Confirm password *</label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" value={values.confirm} onChange={set("confirm")} />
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
          Next
        </button>
      </div>
    </form>
  );
}
