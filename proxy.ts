import { NextResponse, type NextRequest } from "next/server";

/**
 * Calibration switch. With LEDGERLY_SIGNUP=reference-good, /signup serves the known-good
 * reference flow, which lives outside Futuro's allowlist. In any other mode the reference
 * page itself returns 404 (see app/reference-good/signup/page.tsx).
 */
export function proxy(req: NextRequest) {
  if (process.env.LEDGERLY_SIGNUP === "reference-good") {
    const url = req.nextUrl.clone();
    url.pathname = `/reference-good${req.nextUrl.pathname}`;
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/signup", "/signup/:path*"] };
