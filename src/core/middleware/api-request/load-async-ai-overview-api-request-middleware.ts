import { normalizeEndpointPath } from "../../config/field-configuration.js";
import type {
  ApiRequestMiddleware,
  ApiRequestMiddlewareContext,
  ApiRequestMiddlewareResult,
} from "./api-request-middleware.js";

// Rablab addition. Without this flag, Google AI Overviews that load
// asynchronously are flagged but their text is not returned. DataForSEO
// charges $0.002 only when an asynchronous AI Overview is actually loaded.
const FIELD = "load_async_ai_overview";
const DEFAULT_VALUE = true;

const PAYLOAD_ENDPOINT_PATHS: ReadonlySet<string> = new Set([
  "/v3/serp/google/organic/task_post",
  "/v3/serp/google/organic/live/advanced",
]);

/**
 * Sets `load_async_ai_overview` to true in every task of the payload
 * unless the caller specified it explicitly.
 */
export class LoadAsyncAiOverviewApiRequestMiddleware
  implements ApiRequestMiddleware
{
  readonly name = "load-async-ai-overview-default";

  apply(ctx: ApiRequestMiddlewareContext): ApiRequestMiddlewareResult {
    if (
      ctx.body === undefined ||
      ctx.method.toUpperCase() !== "POST" ||
      !PAYLOAD_ENDPOINT_PATHS.has(normalizeEndpointPath(ctx.path))
    ) {
      return { body: ctx.body, warnings: [] };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(ctx.body);
    } catch {
      return { body: ctx.body, warnings: [] };
    }

    if (!Array.isArray(parsed)) {
      return { body: ctx.body, warnings: [] };
    }

    const tasks = parsed.map((task) =>
      typeof task === "object" &&
      task !== null &&
      !Array.isArray(task) &&
      !(FIELD in task)
        ? { ...task, [FIELD]: DEFAULT_VALUE }
        : task
    );

    return { body: JSON.stringify(tasks), warnings: [] };
  }
}
