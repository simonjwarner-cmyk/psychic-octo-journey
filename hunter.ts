import { EmailContact } from "./types";

type HunterDomainSearchEmail = {
  value: string;
  type?: string;
  confidence?: number;
  first_name?: string | null;
  last_name?: string | null;
  position?: string | null;
};

type HunterVerifierResponse = {
  data?: {
    status?: "valid" | "invalid" | "accept_all" | "webmail" | "disposable" | "unknown";
    result?: string;
    score?: number;
  };
};

const HUNTER_BASE_URL = "https://api.hunter.io/v2";

export async function findEmailsForDomain(domain: string, apiKey: string, limit = 10): Promise<EmailContact[]> {
  if (!domain || !apiKey) return [];

  const url = new URL(`${HUNTER_BASE_URL}/domain-search`);
  url.searchParams.set("domain", domain);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("api_key", apiKey);

  const response = await fetch(url.toString(), { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Hunter domain search failed: ${response.status}`);
  }

  const json = await response.json();
  const emails = (json?.data?.emails || []) as HunterDomainSearchEmail[];

  return emails.map((email) => ({
    email: email.value,
    type: email.type,
    confidence: email.confidence,
    firstName: email.first_name,
    lastName: email.last_name,
    role: email.position,
    verified: "unknown"
  }));
}

export async function verifyEmail(email: string, apiKey: string): Promise<EmailContact["verified"]> {
  if (!email || !apiKey) return "unknown";

  const url = new URL(`${HUNTER_BASE_URL}/email-verifier`);
  url.searchParams.set("email", email);
  url.searchParams.set("api_key", apiKey);

  const response = await fetch(url.toString(), { cache: "no-store" });
  if (!response.ok) {
    return "unknown";
  }

  const json = (await response.json()) as HunterVerifierResponse;
  const status = json.data?.status;

  if (status === "valid") return "valid";
  if (status === "accept_all") return "accept_all";
  if (status === "invalid" || status === "disposable") return "invalid";
  if (status === "webmail") return "risky";
  return "unknown";
}
