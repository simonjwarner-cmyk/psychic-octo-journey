export type EmailContact = {
  email: string;
  type?: string;
  confidence?: number;
  firstName?: string | null;
  lastName?: string | null;
  role?: string | null;
  verified?: "valid" | "accept_all" | "risky" | "invalid" | "unknown";
};

export type Lead = {
  id: string;
  businessName: string;
  category: string;
  address: string;
  city: string;
  phone?: string;
  website?: string;
  domain?: string;
  rating?: number;
  source: "demo" | "google_places";
  bestEmail?: string;
  contactName?: string;
  contactRole?: string;
  emailConfidence?: number;
  emailStatus?: string;
  emails: EmailContact[];
  leadQuality: "basic" | "enriched" | "verified" | "decision-maker";
};

export type SearchResponse = {
  mode: "demo" | "live";
  query: string;
  city: string;
  creditsUsed: number;
  leads: Lead[];
  notes: string[];
};
