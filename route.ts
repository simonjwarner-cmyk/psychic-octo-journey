import { NextRequest, NextResponse } from "next/server";
import { getDemoLeads } from "../../../lib/demoData";
import { searchLiveLeads } from "../../../lib/googlePlaces";
import { SearchResponse } from "../../../lib/types";

export const dynamic = "force-dynamic";

type SearchBody = {
  query?: string;
  city?: string;
  maxResults?: number;
  demoMode?: boolean;
};

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as SearchBody;
  const query = (body.query || "nightclubs").trim();
  const city = (body.city || "Boston").trim();
  const maxResults = Math.min(Math.max(Number(body.maxResults || 10), 1), 20);

  const googleApiKey = process.env.GOOGLE_PLACES_API_KEY;
  const hunterApiKey = process.env.HUNTER_API_KEY;
  const forceDemo = body.demoMode === true;

  if (!googleApiKey || forceDemo) {
    const demoLeads = getDemoLeads(query, city).slice(0, maxResults);
    const response: SearchResponse = {
      mode: "demo",
      query,
      city,
      creditsUsed: demoLeads.length,
      leads: demoLeads,
      notes: [
        "Demo mode is active because GOOGLE_PLACES_API_KEY is missing or demoMode was enabled.",
        "Add GOOGLE_PLACES_API_KEY and HUNTER_API_KEY in your environment to run live enrichment."
      ]
    };
    return NextResponse.json(response);
  }

  try {
    const leads = await searchLiveLeads({
      query,
      city,
      googleApiKey,
      hunterApiKey,
      maxResults,
      verifyBestEmail: true
    });

    const response: SearchResponse = {
      mode: "live",
      query,
      city,
      creditsUsed: leads.length,
      leads,
      notes: hunterApiKey
        ? ["Live Google Places + Hunter enrichment ran successfully."]
        : ["Live Google Places ran successfully, but Hunter enrichment is disabled because HUNTER_API_KEY is missing."]
    };

    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown search error",
        fallback: getDemoLeads(query, city).slice(0, maxResults)
      },
      { status: 500 }
    );
  }
}
