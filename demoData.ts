import { Lead } from "./types";
import { slugify } from "./utils";

const templates = [
  {
    businessName: "Royale Boston",
    category: "Nightclub / Events Venue",
    address: "279 Tremont Street, Boston, MA",
    phone: "+1 617-338-7699",
    website: "https://royaleboston.com",
    domain: "royaleboston.com",
    rating: 4.1,
    emails: [
      { email: "events@royaleboston.com", type: "generic", confidence: 93, role: "Events" },
      { email: "info@royaleboston.com", type: "generic", confidence: 86, role: "General" }
    ]
  },
  {
    businessName: "The Grand Boston",
    category: "Nightclub",
    address: "58 Seaport Blvd, Boston, MA",
    phone: "+1 617-322-0200",
    website: "https://thegrandboston.com",
    domain: "thegrandboston.com",
    rating: 3.8,
    emails: [
      { email: "info@thegrandboston.com", type: "generic", confidence: 91, role: "General" },
      { email: "events@thegrandboston.com", type: "generic", confidence: 88, role: "Events" }
    ]
  },
  {
    businessName: "Big Night Live",
    category: "Live Music Venue / Nightclub",
    address: "110 Causeway Street, Boston, MA",
    phone: "+1 617-896-5222",
    website: "https://bignightlive.com",
    domain: "bignightlive.com",
    rating: 4.2,
    emails: [
      { email: "booking@bignightlive.com", type: "generic", confidence: 89, role: "Booking" },
      { email: "info@bignightlive.com", type: "generic", confidence: 84, role: "General" }
    ]
  },
  {
    businessName: "Legacy Boston",
    category: "Nightclub",
    address: "79 Warrenton Street, Boston, MA",
    phone: "+1 617-422-0045",
    website: "https://legacyboston.com",
    domain: "legacyboston.com",
    rating: 4.0,
    emails: [
      { email: "info@legacyboston.com", type: "generic", confidence: 80, role: "General" }
    ]
  },
  {
    businessName: "Mémoire Boston",
    category: "Nightclub",
    address: "1 Broadway, Everett, MA",
    phone: "+1 857-770-3490",
    website: "https://memoireboston.com",
    domain: "memoireboston.com",
    rating: 3.9,
    emails: [
      { email: "info@memoireboston.com", type: "generic", confidence: 82, role: "General" },
      { email: "events@memoireboston.com", type: "generic", confidence: 87, role: "Events" }
    ]
  },
  {
    businessName: "Scorpion Bar Boston",
    category: "Bar / Nightlife",
    address: "58 Seaport Blvd, Boston, MA",
    phone: "+1 617-295-0001",
    website: "https://scorpionbar.com",
    domain: "scorpionbar.com",
    rating: 4.0,
    emails: [
      { email: "events@scorpionbar.com", type: "generic", confidence: 86, role: "Events" }
    ]
  }
];

export function getDemoLeads(query: string, city: string): Lead[] {
  const normalizedQuery = query.toLowerCase();
  const inferredCategory = normalizedQuery.includes("gym")
    ? "Gym / Fitness Studio"
    : normalizedQuery.includes("spa")
      ? "Med Spa / Aesthetics"
      : normalizedQuery.includes("roof")
        ? "Roofing Contractor"
        : normalizedQuery.includes("club") || normalizedQuery.includes("night")
          ? "Nightclub"
          : "Local Business";

  return templates.map((item, index) => {
    const emails = item.emails.map((email, emailIndex) => ({
      ...email,
      firstName: emailIndex === 0 && email.type !== "generic" ? "Alex" : null,
      lastName: emailIndex === 0 && email.type !== "generic" ? "Morgan" : null,
      verified: emailIndex === 0 ? "valid" : "unknown" as const
    }));
    const bestEmail = emails[0];
    return {
      id: `${slugify(item.businessName)}-${index}`,
      businessName: item.businessName,
      category: normalizedQuery.includes("nightclub") ? "Nightclub" : inferredCategory,
      address: item.address,
      city: city || "Boston",
      phone: item.phone,
      website: item.website,
      domain: item.domain,
      rating: item.rating,
      source: "demo",
      bestEmail: bestEmail?.email,
      contactName: bestEmail?.firstName ? `${bestEmail.firstName} ${bestEmail.lastName}` : undefined,
      contactRole: bestEmail?.role || undefined,
      emailConfidence: bestEmail?.confidence,
      emailStatus: bestEmail?.verified,
      emails,
      leadQuality: bestEmail?.verified === "valid" ? "verified" : "enriched"
    } satisfies Lead;
  });
}
