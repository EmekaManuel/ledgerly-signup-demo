import { cookies } from "next/headers";
import { findUser } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Welcome() {
  const email = (await cookies()).get("ledgerly_session")?.value;
  const user = email ? findUser(email) : null;
  return (
    <main className="container">
      {user ? (
        <>
          <h1 data-testid="welcome-heading">Welcome to Ledgerly, {user.firstName}!</h1>
          <p>Your account is ready. Let&apos;s send your first invoice.</p>
          <a className="btn" href="/">Create your first invoice</a>
        </>
      ) : (
        <>
          <h1>You&apos;re not signed in</h1>
          <p><a href="/signup">Create an account</a> to get started.</p>
        </>
      )}
    </main>
  );
}
