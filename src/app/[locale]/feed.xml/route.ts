import { blogFeedResponse, isFeedLocale } from "@/lib/blog-feed";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params;
  if (!isFeedLocale(locale)) {
    return new Response("Not Found", { status: 404 });
  }
  return blogFeedResponse(locale);
}
