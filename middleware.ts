// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("firebase-auth")?.value;

  if (req.nextUrl.pathname.startsWith("/admin") && !token) {
    const res = NextResponse.redirect(new URL("/login", req.url));
    // Must not be cached, or the browser keeps redirecting after login
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  return NextResponse.next();
}
