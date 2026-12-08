const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const ALLOWED_DOMAINS = [
  "linkedin.com",
  "indeed.com",
  "glassdoor.com",
  "lever.co",
  "greenhouse.io",
  "workday.com",
  "monster.com",
  "ziprecruiter.com",
  "wellfound.com",
  "angel.co",
  "dice.com",
  "simplyhired.com",
  "careerbuilder.com",
  "flexjobs.com",
  "stackoverflow.com",
  "remote.co",
  "remotive.com",
  "weworkremotely.com",
  "github.com",
  "behance.net",
  "dribbble.com",
];

function isAllowed(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");
    return ALLOWED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

function extractTextFromHtml(html: string): string {
  const noScripts = html.replace(/<script[\s\S]*?<\/script>/gi, " ");
  const noStyles = noScripts.replace(/<style[\s\S]*?<\/style>/gi, " ");
  const noTags = noStyles.replace(/<[^>]+>/g, " ");
  const decoded = noTags
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  return decoded.replace(/\s+/g, " ").trim();
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    if (!url || typeof url !== "string") {
      return new Response(
        JSON.stringify({ error: "A URL is required." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (!isAllowed(url)) {
      return new Response(
        JSON.stringify({
          error: "This domain is not supported. Please paste the job description text directly.",
        }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; SkillScope/1.0; +https://skillscope.app/bot)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: `Could not fetch this page (status ${response.status}). Try pasting the text instead.` }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const html = await response.text();
    const text = extractTextFromHtml(html);

    if (text.length < 50) {
      return new Response(
        JSON.stringify({ error: "The page content was too short to analyze. Try pasting the text directly." }),
        { status: 422, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    let title = "";
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    if (titleMatch) {
      title = titleMatch[1].trim().split(/[|\-–—]/)[0].trim();
    }

    const maxChars = 12000;
    const truncated = text.length > maxChars ? text.slice(0, maxChars) : text;

    return new Response(
      JSON.stringify({ text: truncated, title }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Could not fetch this URL. Try pasting the job description text instead." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
