import { NextResponse } from "next/server";

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Check if trying to access /crm
  if (pathname.startsWith("/crm")) {
    // Get auth token from cookies - backend sets 'accessToken' as httpOnly cookie
    const accessToken = request.cookies.get("accessToken")?.value;
    const refreshToken = request.cookies.get("refreshToken")?.value;

    // Let the API refresh an expired access token while the refresh token is valid.
    if (!accessToken && !refreshToken) {
      console.log("🔒 [Middleware] No auth token found! Redirecting to /login");
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

// Configure which routes to apply middleware to
export const config = {
  matcher: ["/crm/:path*"],
};
