import { NextResponse, type NextRequest } from "next/server";

import { isKnownPath } from "@/lib/known-routes";

/**
 * Answer unknown courses, lessons, question banks and mock papers with a real 404.
 *
 * With Cache Components the page's own `notFound()` runs after the static shell has been sent, so
 * the status would stay 200. Rewriting here, before rendering, to a path that matches no route
 * makes Next.js serve its not-found page with status 404, while the browser keeps the typed URL.
 */
export function proxy(request: NextRequest) {
  if (isKnownPath(request.nextUrl.pathname)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/_k12/not-found/page", request.url));
}

export const config = {
  // Pages only: skip Next.js internals and files with an extension (favicon.ico, images, …).
  matcher: ["/((?!_next/|_vercel/|api/|.*\\.[^/]+$).*)"],
};
