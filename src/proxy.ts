import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import type { NextRequest } from "next/server";

const localeMiddleware = createMiddleware(routing);

export const config = {
  // Match all pathnames except for
  // - ... if they start with `/api`, `/_next`, `/_vercel` or `/relay-buRP`
  // - ... the ones containing a dot (e.g. `favicon.ico`), unless explicitly locale-prefixed
  matcher: ["/((?!api|_next|_vercel|relay-buRP|.*\\..*).*)", "/en-SG/:path*", "/zh-SG/:path*"]
};

export default function proxy(request: NextRequest) {
  return localeMiddleware(request);
}
