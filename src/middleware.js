import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const hasAdminSession = Boolean(request.cookies.get("dawai24_admin_session")?.value);
  const hasCustomerSession = Boolean(request.cookies.get("dawai24_customer_session")?.value);

  if (pathname === "/api/auth/session" && request.method === "GET"
      && !hasAdminSession
      && !hasCustomerSession) {
    return NextResponse.json({ admin: null, customer: null }, {
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  if (pathname === "/login" && hasAdminSession) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (pathname.startsWith("/admin") && pathname !== "/admin/login" && !hasAdminSession) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", "/admin");
    return NextResponse.redirect(url);
  }

  if ((pathname.startsWith("/account") || pathname.startsWith("/orders")) && !hasCustomerSession) {
    if (hasAdminSession) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
