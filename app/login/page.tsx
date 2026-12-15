"use client";
import { useState } from "react";

export default function Login() {
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <main className="container" style={{ maxWidth: 420 }}>
      <h1>Log in</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setMsg("We couldn't log you in with those details.");
        }}
      >
        <p><label htmlFor="login-email">Email</label><br /><input id="login-email" type="email" style={{ width: "100%", padding: 10 }} /></p>
        <p><label htmlFor="login-password">Password</label><br /><input id="login-password" type="password" style={{ width: "100%", padding: 10 }} /></p>
        {msg && <p role="alert" style={{ color: "var(--danger)" }}>{msg}</p>}
        <button className="btn" type="submit">Log in</button>
      </form>
      <p>New to Ledgerly? <a href="/signup">Create an account</a></p>
    </main>
  );
}
