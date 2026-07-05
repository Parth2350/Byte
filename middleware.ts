import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * Route protection + Role-Based Access Control.
 * - /dashboard  → any authenticated user
 * - /admin      → ADMIN or SUPER_ADMIN
 * - /judge      → JUDGE (or admins)
 */
export default withAuth(
  function middleware(req) {
    const { token } = req.nextauth;
    const { pathname } = req.nextUrl;
    const role = (token?.role as string) ?? "PARTICIPANT";

    if (pathname.startsWith("/admin") && !["ADMIN", "SUPER_ADMIN"].includes(role)) {
      return NextResponse.redirect(new URL("/dashboard?error=forbidden", req.url));
    }

    if (
      pathname.startsWith("/judge") &&
      !["JUDGE", "ADMIN", "SUPER_ADMIN"].includes(role)
    ) {
      return NextResponse.redirect(new URL("/dashboard?error=forbidden", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/judge/:path*"],
};
