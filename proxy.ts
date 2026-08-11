import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

import { auth } from "@/lib/auth"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const session = await auth.api.getSession({
    headers: request.headers,
  })

  const isPublicOnlyRoute = pathname === "/" || pathname.startsWith("/auth/")
  const isProtectedRoute = pathname.startsWith("/ai-keyword") || pathname.startsWith("/ai-search-visibility")

  if (session && isPublicOnlyRoute) {
    return NextResponse.redirect(new URL("/ai-keyword", request.url))
  }

  if (!session && isProtectedRoute) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/", "/auth/:path*", "/ai-keyword/:path*", "/ai-search-visibility/:path*"],
}
