import { notFound } from "next/navigation";
import GoodSignup from "@/reference-good/GoodSignup";

/** Known-good calibration reference. Served at /signup via proxy.ts only when LEDGERLY_SIGNUP=reference-good. */
export const metadata = { title: "Create your Ledgerly account" };
export const dynamic = "force-dynamic";

export default function ReferenceSignupPage() {
  if (process.env.LEDGERLY_SIGNUP !== "reference-good") notFound();
  return <GoodSignup />;
}
