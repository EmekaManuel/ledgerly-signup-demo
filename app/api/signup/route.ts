import { NextResponse } from "next/server";
import { createUser } from "@/lib/db";
import { validateSignup, type SignupInput } from "@/lib/validation";

export async function POST(req: Request) {
  let body: Partial<SignupInput>;
  try {
    body = (await req.json()) as Partial<SignupInput>;
  } catch {
    return NextResponse.json({ ok: false, field: null, code: "bad_request" }, { status: 400 });
  }
  const v = validateSignup(body);
  if (!v.ok) return NextResponse.json({ ok: false, field: v.field, code: v.code }, { status: 400 });
  const { password, ...rest } = v.value;
  const result = createUser({ ...rest, role: rest.role ?? null, country: rest.country ?? null, password });
  if (result === "exists") return NextResponse.json({ ok: false, field: "email", code: "email_taken" }, { status: 409 });
  const res = NextResponse.json({ ok: true, redirect: "/welcome" }, { status: 201 });
  res.cookies.set("ledgerly_session", v.value.email, { httpOnly: true, sameSite: "lax", path: "/" });
  return res;
}
