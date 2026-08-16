import { createClient, type PlainClientAPI } from "contentful-management";

const CDA_BASE = "https://cdn.contentful.com";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name}`);
  return value;
}

function environmentId(): string {
  return process.env.CONTENTFUL_ENVIRONMENT || "master";
}

/** Contentful returns protocol-relative asset URLs (`//images.ctfassets.net/...`). */
export function contentfulAssetUrl(url: string): string {
  return url.startsWith("//") ? `https:${url}` : url;
}

export type ContentfulAsset = {
  sys: { id: string };
  fields: { file: { url: string } };
};

export type ContentfulEntry<Fields> = {
  sys: { id: string };
  fields: Fields;
};

export type ContentfulCollection<Fields> = {
  items: ContentfulEntry<Fields>[];
  includes?: { Asset?: ContentfulAsset[] };
};

/**
 * Reads via the Content Delivery API using plain `fetch`, rather than the `contentful`
 * SDK, so callers get direct control over Next.js's fetch-based cache/revalidate options
 * (this project doesn't use Cache Components — see caching-without-cache-components.md).
 */
export async function fetchEntries<Fields>(
  contentType: string,
  options: { tags?: string[]; revalidate?: number } = {}
): Promise<ContentfulCollection<Fields>> {
  const spaceId = requireEnv("CONTENTFUL_SPACE_ID");
  const accessToken = requireEnv("CONTENTFUL_ACCESS_TOKEN");

  const url = new URL(
    `${CDA_BASE}/spaces/${spaceId}/environments/${environmentId()}/entries`
  );
  url.searchParams.set("content_type", contentType);
  url.searchParams.set("include", "1");

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
    next: { tags: options.tags, revalidate: options.revalidate },
  });

  if (!res.ok) {
    throw new Error(
      `Contentful request for "${contentType}" failed (${res.status}): ${await res.text()}`
    );
  }

  return res.json();
}

/**
 * Writes (order creation, the seed script) need the Management API — the Delivery API
 * above is read-only. Management access uses a separate, higher-privilege token and
 * should only ever be reached from server-only code (Route Handlers, scripts). Uses the
 * "plain" client (the SDK's recommended default — the nested/chainable client is
 * deprecated), scoped to this space/environment so callers can omit spaceId/environmentId
 * on every call.
 */
export function getManagementClient(): PlainClientAPI {
  const spaceId = requireEnv("CONTENTFUL_SPACE_ID");
  const managementToken = requireEnv("CONTENTFUL_MANAGEMENT_TOKEN");

  return createClient(
    { accessToken: managementToken },
    { defaults: { spaceId, environmentId: environmentId() } }
  );
}
