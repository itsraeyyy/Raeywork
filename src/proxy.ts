import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminSessionToken } from "@/lib/server/tokens";

/**
 * Gate the Studio before rendering so unauthenticated visitors get a real
 * redirect instead of a streamed placeholder. Route handlers and pages still
 * verify the session themselves as defense in depth.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authenticated = verifyAdminSessionToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value);

  if (pathname === "/studio/login") {
    if (!authenticated) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = "/studio";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (authenticated) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/studio/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/studio", "/studio/:path*"],
};
