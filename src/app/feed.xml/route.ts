import { blogFeedResponse } from "@/lib/blog-feed";
import { routing } from "@/i18n/routing";

/** Default feed follows the site default locale (FR) with 200 item URLs. */
export async function GET() {
  return blogFeedResponse(routing.defaultLocale as "fr");
}
