import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { isClerkConfigured } from "@/lib/clerk-env";

const intlMiddleware = createIntlMiddleware(routing);

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/health",
  "/features",
  "/industries(.*)",
  "/pricing",
  "/demo",
  "/faq",
  "/contact",
  "/privacy",
  "/terms",
  "/el(.*)",
  "/(en|el)/(features|industries|pricing|demo|faq|contact|privacy|terms)(.*)",
]);

const clerkAuthMiddleware = clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }

  if (request.nextUrl.pathname.startsWith("/org")) {
    const response = NextResponse.next();
    response.headers.set("x-pathname", request.nextUrl.pathname);
    return response;
  }

  if (request.nextUrl.pathname.startsWith("/api")) {
    return;
  }

  if (
    request.nextUrl.pathname.startsWith("/sign-in") ||
    request.nextUrl.pathname.startsWith("/sign-up")
  ) {
    return;
  }

  return intlMiddleware(request);
});

export default function middleware(request: NextRequest, event: NextFetchEvent) {
  if (!isClerkConfigured()) {
    const { pathname } = request.nextUrl;
    if (pathname.startsWith("/org") && pathname !== "/org") {
      const response = NextResponse.next();
      response.headers.set("x-pathname", pathname);
      return response;
    }
    if (
      pathname.startsWith("/api") ||
      pathname.startsWith("/sign-in") ||
      pathname.startsWith("/sign-up")
    ) {
      return NextResponse.next();
    }
    return intlMiddleware(request);
  }

  return clerkAuthMiddleware(request, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};