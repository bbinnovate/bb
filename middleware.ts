import { NextResponse, type NextRequest } from "next/server";
import { OPEN } from "@/lib/cms/open";

// Sends signed-out visitors to /login. The page and every request behind it check the account again.
export function middleware(req: NextRequest) {
  if (!OPEN || req.cookies.get("bb-cms")?.value) return NextResponse.next();
  const res = NextResponse.redirect(new URL("/login", req.url));
  res.headers.set("Cache-Control", "private, no-store"); // a cached redirect would stick after signing in
  return res;
}
export const config = { matcher: ["/admin", "/admin/:path*"] };
