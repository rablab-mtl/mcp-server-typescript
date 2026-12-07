/**
 * Server-level instructions returned to MCP clients during initialize.
 */
export class McpServerInstructions {
  static readonly TEXT =
  `DataForSEO API tools: browse documentation (docs_index, docs_list_sections, docs_search) and make authenticated API requests (api_request).
   Access is already authenticated (Rablab Google sign-in); never ask the user for DataForSEO credentials or an OAuth token.
   Before calling an endpoint you have not used in this conversation, read its documentation with docs_search to get the exact path and parameters.
   Google Organic SERP requests default to resolve_poisoned_results, resolve_goto_urls and load_async_ai_overview set to true.`;
}