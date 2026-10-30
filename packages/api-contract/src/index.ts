/**
 * Oasian API contract package.
 * Import the OpenAPI document or use path exports for tooling.
 *
 * @example
 * import openapi from "@workspace/api-contract/openapi.json"
 * import { openApiDocument, OPENAPI_PATH } from "@workspace/api-contract"
 */
import openApiDocument from "../openapi.json" with { type: "json" }

export { openApiDocument }
export default openApiDocument

/** Workspace-relative path to the OpenAPI document (for CLI / codegen). */
export const OPENAPI_PATH = "packages/api-contract/openapi.json" as const

export const OPENAPI_VERSION = openApiDocument.openapi
export const API_VERSION = openApiDocument.info.version
export const API_TITLE = openApiDocument.info.title
