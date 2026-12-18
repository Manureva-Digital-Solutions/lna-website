import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";
import { isFrOnlyRequestPath } from "./lib/fr-only-routes";

const handleI18n = createMiddleware(routing);

/**
 * next-intl's `Link` header points `hreflang="x-default"` at the unprefixed
 * path (`/` or `/pricing`). The HTML alternates and the sitemap use `/fr`.
 * Rewrite x-default so it is the same URL as `hreflang="fr"`.
 */
function alignXDefault(link: string): string {
  const entries = link.split(/,(?=\s*<)/);
  const french = entries.find((entry) => /hreflang="fr"/i.test(entry));
  const frenchUrl = french?.match(/<([^>]+)>/)?.[1];
  if (!frenchUrl) return link;
  return entries
    .map((entry) =>
      /hreflang="x-default"/i.test(entry)
        ? entry.replace(/<[^>]+>/, `<${frenchUrl}>`)
        : entry
    )
    .join(",");
}

/**
 * next-intl redirects with 307. Locale targets are stable (`localeDetection`
 * is off, so they do not follow Accept-Language or the NEXT_LOCALE cookie),
 * so the redirect can be permanent. 308 keeps the method, matching Next.js
 * `permanent: true`.
 */
function toPermanentRedirect(response: NextResponse): NextResponse {
  if (response.status !== 307 && response.status !== 302) return response;
  const location = response.headers.get("location");
  if (!location) return response;

  const permanent = NextResponse.redirect(location, 308);
  const setCookies = response.headers.getSetCookie();
  response.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower === "location" || lower === "set-cookie") return;
    permanent.headers.set(key, value);
  });
  for (const cookie of setCookies) {
    permanent.headers.append("set-cookie", cookie);
  }
  return permanent;
}

export default function middleware(request: NextRequest) {
  // `/` is always the French homepage. Handled here, before next-intl, so the
  // status is 308 and the target does not depend on a cookie or Accept-Language.
  // French stays on `/fr/...` (localePrefix `always`); serving French at `/`
  // would drop the prefix the canonicals, sitemap, and hreflang already use.
  if (request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/fr";
    return NextResponse.redirect(url, 308);
  }

  const response = toPermanentRedirect(handleI18n(request));
  if (response.status >= 300 && response.status < 400) return response;

  // LNAW-170 — French-only guides must not emit hreflang Link headers.
  if (isFrOnlyRequestPath(request.nextUrl.pathname)) {
    response.headers.delete("link");
    return response;
  }

  const link = response.headers.get("link");
  if (link) response.headers.set("link", alignXDefault(link));
  return response;
}

export const config = {
  matcher: ["/", "/((?!api|_next|.*\\..*).+)"],
};
