import { Lead } from "./types";
import { extractDomain, slugify } from "./utils";
import { findEmailsForDomain, verifyEmail } from "./hunter";

type GooglePlace = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  types?: string[];
};

type GoogleTextSearchResponse = {
  places?: GooglePlace[];
};

const GOOGLE_TEXT_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";

function categoryFromTypes(types?: string[], fallback = "Local Business") {
  if (!types?.length) return fallback;
  const preferred = types.find((type) => !["point_of_interest", "establishment"].includes(type));
  return (preferred || fallback).replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

export async function searchLiveLeads({
  query,
  city,
  googleApiKey,
  hunterApiKey,
  maxResults = 10,
  verifyBestEmail = true
}: {
  query: string;
  city: string;
  googleApiKey: string;
  hunterApiKey?: string;
  maxResults?: number;
  verifyBestEmail?: boolean;
}): Promise<Lead[]> {
  const textQuery = city ? `${query} in ${city}` : query;

  const response = await fetch(GOOGLE_TEXT_SEARCH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": googleApiKey,
      "X-Goog-FieldMask": [
        "places.id",
        "places.displayName",
        "places.formattedAddress",
        "places.nationalPhoneNumber",
        "places.internationalPhoneNumber",
        "places.websiteUri",
        "places.rating",
        "places.types"
      ].join(",")
    },
    body: JSON.stringify({
      textQuery,
      pageSize: Math.min(Math.max(maxResults, 1), 20)
    }),
    cache: "no-store"
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Google Places search failed: ${response.status} ${errorText}`);
  }

  const json = (await response.json()) as GoogleTextSearchResponse;
  const places = json.places || [];

  const leads = await Promise.all(
    places.map(async (place, index) => {
      const businessName = place.displayName?.text || "Unknown business";
      const website = place.websiteUri;
      const domain = extractDomain(website);
      const emails = domain && hunterApiKey ? await findEmailsForDomain(domain, hunterApiKey, 10).catch(() => []) : [];
      const bestEmail = emails[0];

      if (bestEmail?.email && hunterApiKey && verifyBestEmail) {
        bestEmail.verified = await verifyEmail(bestEmail.email, hunterApiKey);
      }

      const contactName = bestEmail?.firstName
        ? `${bestEmail.firstName} ${bestEmail.lastName || ""}`.trim()
        : undefined;

      return {
        id: place.id || `${slugify(businessName)}-${index}`,
        businessName,
        category: categoryFromTypes(place.types, query),
        address: place.formattedAddress || "",
        city,
        phone: place.nationalPhoneNumber || place.internationalPhoneNumber,
        website,
        domain,
        rating: place.rating,
        source: "google_places",
        bestEmail: bestEmail?.email,
        contactName,
        contactRole: bestEmail?.role || undefined,
        emailConfidence: bestEmail?.confidence,
        emailStatus: bestEmail?.verified,
        emails,
        leadQuality: bestEmail?.verified === "valid" ? "verified" : emails.length ? "enriched" : "basic"
      } satisfies Lead;
    })
  );

  return leads;
}
