import { NextResponse } from "next/server";
import { findUser, isDemoMode } from "@/lib/db";

/** Demo mode only: used by the success checker to confirm a user record exists. */
export async function GET(req: Request) {
  if (!isDemoMode()) return NextResponse.json({ error: "not found" }, { status: 404 });
  const email = new URL(req.url).searchParams.get("email");
  if (!email) return NextResponse.json({ error: "email required" }, { status: 400 });
  const user = findUser(email);
  return NextResponse.json({ exists: user !== null, createdAt: user?.createdAt ?? null });
}
