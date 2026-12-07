/**
 * Rablab entry point for the DataForSEO MCP worker (v3).
 *
 * Wraps the upstream v3 worker with @cloudflare/workers-oauth-provider so the
 * /mcp and /sse endpoints require an access token issued after a Google
 * sign-in by an allowlisted user (see google-handler.ts).
 *
 * The access token presented by the MCP client is a Rablab token, not a
 * DataForSEO token: it is stripped before the request reaches the upstream
 * handler, which then falls back to the DATAFORSEO_USERNAME /
 * DATAFORSEO_PASSWORD Worker secrets.
 */

import OAuthProvider from "@cloudflare/workers-oauth-provider";
import upstreamWorker, { DataForSEOUniversalMcpAgent } from "./index-worker.js";
import { GoogleHandler } from "./google-handler.js";

// Exported under the v2 class name: the Durable Object binding and migration
// stay identical to v2, so no migration runs and rollback stays possible.
export { DataForSEOUniversalMcpAgent as DataForSEOMcpAgent };

type FetchContext = Parameters<typeof upstreamWorker.fetch>[2];

const dataForSeoApiHandler = {
  async fetch(request: Request, env: Env, ctx: FetchContext): Promise<Response> {
    const headers = new Headers(request.headers);
    headers.delete("authorization");
    return upstreamWorker.fetch(new Request(request, { headers }), env, ctx);
  },
};

export default new OAuthProvider({
  apiHandlers: {
    "/mcp": dataForSeoApiHandler as never,
    "/sse": dataForSeoApiHandler as never,
  },
  defaultHandler: GoogleHandler as never,
  authorizeEndpoint: "/authorize",
  tokenEndpoint: "/token",
  clientRegistrationEndpoint: "/register",
});
