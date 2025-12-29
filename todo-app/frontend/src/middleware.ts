import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Paths that require authentication
const protectedPaths = ["/todos", "/dashboard"];

// Paths that are only for unauthenticated users
const authPaths = ["/signin", "/signup", "/forgot-password"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get("session_token");

  // Check if path requires authentication
  const isProtectedPath = protectedPaths.some((path) =>
    pathname.startsWith(path)
  );

  // Check if path is for unauthenticated users only
  const isAuthPath = authPaths.some((path) => pathname.startsWith(path));

  // Redirect unauthenticated users from protected paths to signin
  if (isProtectedPath && !sessionToken) {
    const url = new URL("/signin", request.url);
    return NextResponse.redirect(url);
  }

  // For auth paths with a session token, validate the session before redirecting
  if (isAuthPath && sessionToken) {
    try {
      // Validate session with backend
      const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
      const response = await fetch(`${backendUrl}/auth/session`, {
        headers: {
          Cookie: `session_token=${sessionToken.value}`,
        },
      });

      // Only redirect to /todos if session is actually valid
      if (response.ok) {
        const url = new URL("/todos", request.url);
        return NextResponse.redirect(url);
      }

      // Session is invalid - clear the cookie and allow access to auth page
      const nextResponse = NextResponse.next();
      nextResponse.cookies.delete("session_token");
      return nextResponse;
    } catch {
      // Backend unreachable - allow access to auth page
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
