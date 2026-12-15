import { NextResponse } from "next/server";
import { isDemoMode, resetUsers } from "@/lib/db";

/** Demo mode only: delete test users (all non-seed users, or those whose email contains ?match=). */
export async function POST(req: Request) {
  if (!isDemoMode()) return NextResponse.json({ error: "not found" }, { status: 404 });
  const match = new URL(req.url).searchParams.get("match") ?? undefined;
  return NextResponse.json({ deleted: resetUsers(match) });
}
