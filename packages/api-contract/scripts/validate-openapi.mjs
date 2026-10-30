#!/usr/bin/env node
/**
 * Lightweight structural validation of openapi.json (no network deps).
 * Run: node scripts/validate-openapi.mjs
 */
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = dirname(fileURLToPath(import.meta.url))
const doc = JSON.parse(readFileSync(join(__dirname, "..", "openapi.json"), "utf8"))

const errors = []

function fail(msg) {
  errors.push(msg)
}

if (doc.openapi !== "3.1.0") fail(`Expected openapi 3.1.0, got ${doc.openapi}`)
if (!doc.info?.title || !doc.info?.version) fail("info.title/version required")
if (!doc.paths || typeof doc.paths !== "object") fail("paths required")
if (!doc.components?.schemas) fail("components.schemas required")
if (!doc.components?.securitySchemes?.BearerAuth) fail("BearerAuth security scheme required")

const httpMethods = new Set(["get", "post", "put", "patch", "delete", "head", "options", "trace"])
const operationIds = new Set()
let opCount = 0

for (const [pathKey, pathItem] of Object.entries(doc.paths)) {
  if (!pathKey.startsWith("/")) fail(`Path must start with /: ${pathKey}`)
  for (const [method, operation] of Object.entries(pathItem)) {
    if (!httpMethods.has(method)) continue
    opCount++
    if (!operation.operationId) fail(`${method.toUpperCase()} ${pathKey}: missing operationId`)
    else if (operationIds.has(operation.operationId)) {
      fail(`Duplicate operationId: ${operation.operationId}`)
    } else {
      operationIds.add(operation.operationId)
    }
    if (!operation.responses || Object.keys(operation.responses).length === 0) {
      fail(`${method.toUpperCase()} ${pathKey}: missing responses`)
    }
    if (!operation.tags?.length) fail(`${method.toUpperCase()} ${pathKey}: missing tags`)
  }
}

function collectRefs(node, acc = []) {
  if (!node || typeof node !== "object") return acc
  if (Array.isArray(node)) {
    for (const item of node) collectRefs(item, acc)
    return acc
  }
  if (typeof node.$ref === "string") acc.push(node.$ref)
  for (const value of Object.values(node)) collectRefs(value, acc)
  return acc
}

const refs = collectRefs(doc)
const known = new Set([
  ...Object.keys(doc.components.schemas || {}).map((k) => `#/components/schemas/${k}`),
  ...Object.keys(doc.components.parameters || {}).map((k) => `#/components/parameters/${k}`),
  ...Object.keys(doc.components.responses || {}).map((k) => `#/components/responses/${k}`),
  ...Object.keys(doc.components.requestBodies || {}).map((k) => `#/components/requestBodies/${k}`),
  ...Object.keys(doc.components.securitySchemes || {}).map(
    (k) => `#/components/securitySchemes/${k}`,
  ),
])

for (const r of refs) {
  if (!r.startsWith("#/")) continue
  if (!known.has(r)) fail(`Unresolved $ref: ${r}`)
}

const requiredTags = [
  "Auth",
  "Profile",
  "ResumeParsing",
  "ResumeBuilder",
  "ResumeAnalyser",
  "Jobs",
  "Recommendations",
  "Applications",
  "Notifications",
  "Recruiter",
  "Admin",
]
const tagNames = new Set((doc.tags || []).map((t) => t.name))
for (const t of requiredTags) {
  if (!tagNames.has(t)) fail(`Missing tag: ${t}`)
}

const requiredPathPrefixes = [
  "/v1/me",
  "/v1/profile",
  "/v1/resume-uploads",
  "/v1/resumes",
  "/v1/analyses",
  "/v1/jobs",
  "/v1/recommendations",
  "/v1/applications",
  "/v1/notifications",
  "/v1/company",
  "/v1/admin",
]
for (const prefix of requiredPathPrefixes) {
  const hit = Object.keys(doc.paths).some((p) => p === prefix || p.startsWith(prefix + "/"))
  if (!hit) fail(`Missing paths for domain prefix: ${prefix}`)
}

if (errors.length) {
  console.error("OpenAPI validation FAILED:\n" + errors.map((e) => `  - ${e}`).join("\n"))
  process.exit(1)
}

console.log("OpenAPI validation OK")
console.log(`  openapi: ${doc.openapi}`)
console.log(`  title: ${doc.info.title} @ ${doc.info.version}`)
console.log(`  paths: ${Object.keys(doc.paths).length}`)
console.log(`  operations: ${opCount}`)
console.log(`  schemas: ${Object.keys(doc.components.schemas).length}`)
console.log(`  $refs checked: ${refs.length}`)
