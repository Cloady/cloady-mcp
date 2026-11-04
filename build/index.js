#!/usr/bin/env node
/**
 * MCP Server generated from OpenAPI spec for cloady-mcp v0.18.0
 */
// Load environment variables from .env file
import dotenv from 'dotenv';
dotenv.config();
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { z, ZodError } from 'zod';
import { jsonSchemaToZod } from 'json-schema-to-zod';
import axios from 'axios';
/**
 * Server configuration
 */
export const SERVER_NAME = "cloady-mcp";
export const SERVER_VERSION = "0.18.0";
// Base URL for the API, can be set via environment variable or determined from OpenAPI spec
export const API_BASE_URL = process.env.API_BASE_URL || "https://cloady.com";
console.error("API_BASE_URL is set to:", API_BASE_URL);
/**
 * MCP Server instance
 */
const server = new Server({ name: SERVER_NAME, version: SERVER_VERSION }, { capabilities: { tools: {} } });
/**
 * Map of tool definitions by name
 */
const toolDefinitionMap = new Map([
    ["getMe", {
            name: "getMe",
            description: `Get the authenticated user`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/me",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateMe", {
            name: "updateMe",
            description: `Update your name, avatar, account card or password (requires full scope).`,
            inputSchema: { "type": "object", "properties": { "requestBody": { "type": "object", "properties": { "name": { "type": "string", "minLength": 1, "maxLength": 80 }, "image": { "anyOf": [{ "type": "string", "maxLength": 300000, "pattern": "^data:image\\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$" }, { "type": "null" }] }, "paymentMethodId": { "description": "A card from startCardSetup becomes the account card; null removes it", "anyOf": [{ "type": "string", "maxLength": 255, "pattern": "^pm_" }, { "type": "null" }] }, "password": { "description": "Sets the password the sign-in page accepts instead of an emailed code; null removes it", "anyOf": [{ "type": "string", "minLength": 12, "maxLength": 72 }, { "type": "null" }] } }, "description": "The JSON request body." } } },
            method: "patch",
            pathTemplate: "/api/me",
            executionParameters: [],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listRegions", {
            name: "listRegions",
            description: `List available regions`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/regions",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getHealth", {
            name: "getHealth",
            description: `Check the control plane's database, registry and every ready region. Public: no token needed. Answers 503 when any check fails.`,
            inputSchema: { "type": "object", "properties": { "component": { "type": "string" } } },
            method: "get",
            pathTemplate: "/api/health",
            executionParameters: [{ "name": "component", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
    ["getAiStatus", {
            name: "getAiStatus",
            description: `Whether Ask AI is set up. Public: no token needed.`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/ai",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
    ["askAi", {
            name: "askAi",
            description: `Public: without credentials a caller gets 7 answers a day per IP address. An API key or a signed-in session gets 60 an hour and answers about its own account, and can build: the AI writes files, uploads them and deploys them, which a \`read\`-scope key cannot. A key that isn't valid is refused rather than answered anonymously. Requests with deployment tools can take up to two hours; read-only and anonymous requests have a ten-minute deadline. Set the client timeout accordingly. \`deploy\` names a template, repository or image the answer suggests deploying. To carry the conversation on with Cloady support, open a ticket with createTicket: the AI answers it first.`,
            inputSchema: { "type": "object", "properties": { "requestBody": { "type": "object", "properties": { "q": { "type": "string", "minLength": 1, "maxLength": 10000 }, "workspace": { "type": "string", "pattern": "^[a-z0-9-]{1,63}$" }, "model": { "default": "openai/gpt-6.1-sol", "description": "The model that answers, as `vendor/model`: the vendor (`openai` or `anthropic`), a slash, then that vendor's own model id, such as `anthropic/claude-opus-5-5`", "type": "string", "pattern": "^(openai|anthropic)\\/\\S+$" }, "providerOptions": { "type": "object", "propertyNames": { "type": "string" }, "additionalProperties": { "type": "object", "propertyNames": { "type": "string" }, "additionalProperties": {} }, "description": "Vendor-specific native request parameters, keyed by vendor. Only the selected vendor is used. Anthropic's effort shorthand maps to output_config.effort. Cloady controls the model, conversation, tools, streaming and output-token limit." } }, "required": ["q"], "description": "The JSON request body." } } },
            method: "post",
            pathTemplate: "/api/ai",
            executionParameters: [],
            requestBodyContentType: "application/json",
            securityRequirements: [{}, { "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["inspectPublicSource", {
            name: "inspectPublicSource",
            description: `Read a public GitHub repository, or a template, and preview what it would deploy. Public: no token needed. Answers 429 when GitHub's rate limit, shared by every caller, runs out. Signed in, use inspectSource.`,
            inputSchema: { "type": "object", "properties": { "requestBody": { "anyOf": [{ "type": "object", "properties": { "repoUrl": { "type": "string", "minLength": 1, "maxLength": 500 }, "token": { "description": "A GitHub token of your own, to read a private repository", "type": "string", "minLength": 1, "maxLength": 500 } }, "required": ["repoUrl"] }, { "type": "object", "properties": { "template": { "type": "string", "minLength": 1, "maxLength": 100 } }, "required": ["template"] }], "type": "object", "description": "The JSON request body." } } },
            method: "post",
            pathTemplate: "/api/inspect",
            executionParameters: [],
            requestBodyContentType: "application/json",
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
    ["lookupImage", {
            name: "lookupImage",
            description: `Look up a public Docker image and the one-service compose file that runs it. Public: no token needed. Reads Docker Hub, ghcr.io, quay.io, gcr.io, public.ecr.aws, mcr.microsoft.com, registry.gitlab.com and lscr.io only. \`image\` is null when the image is not found.`,
            inputSchema: { "type": "object", "properties": { "ref": { "type": "string", "maxLength": 255 } }, "required": ["ref"] },
            method: "get",
            pathTemplate: "/api/registry",
            executionParameters: [{ "name": "ref", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
    ["checkDns", {
            name: "checkDns",
            description: `The addresses a custom domain must point at and, with \`host\`, whether it already does and whether another app holds it. Public: no token needed.`,
            inputSchema: { "type": "object", "properties": { "host": { "type": "string" } } },
            method: "get",
            pathTemplate: "/api/dns",
            executionParameters: [{ "name": "host", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
    ["checkDomains", {
            name: "checkDomains",
            description: `Checks a name across popular extensions, with what registering each costs on Cloady. \`q\` is a name (\`acme\`) or a domain (\`acme.dev\`): the name searched for comes first, with .com when no extension was typed, then the same name under other extensions, then free variants of it. Availability comes from each registry's RDAP server, or from DNS where an extension has none, so registerDomain's dry run has the final word, on premium names too. With \`exact\`, only the name searched for is checked. Public: no token needed.`,
            inputSchema: { "type": "object", "properties": { "q": { "type": "string", "minLength": 1, "maxLength": 253, "description": "A name like `acme`, or a domain like `acme.dev`" }, "exact": { "description": "Check only the name searched for", "type": "boolean" } }, "required": ["q"] },
            method: "get",
            pathTemplate: "/api/domains",
            executionParameters: [{ "name": "q", "in": "query" }, { "name": "exact", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
    ["getWhois", {
            name: "getWhois",
            description: `What the domain's registry publishes over RDAP: registrar, dates, statuses, nameservers, DNSSEC and the registrant, which is usually redacted. For an extension without RDAP, only whether the domain has nameservers is known. Public: no token needed.`,
            inputSchema: { "type": "object", "properties": { "domain": { "type": "string" } }, "required": ["domain"] },
            method: "get",
            pathTemplate: "/api/domains/{domain}/whois",
            executionParameters: [{ "name": "domain", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
    ["contactSupport", {
            name: "contactSupport",
            description: `Send a message to Cloady support without an account. Public: no token needed.`,
            inputSchema: { "type": "object", "properties": { "requestBody": { "type": "object", "properties": { "email": { "type": "string" }, "subject": { "type": "string", "maxLength": 160 }, "message": { "type": "string", "minLength": 1, "maxLength": 8000 }, "website": { "description": "Leave empty: a filled value is treated as spam and dropped", "type": "string" } }, "required": ["email", "message"], "description": "The JSON request body." } } },
            method: "post",
            pathTemplate: "/api/support",
            executionParameters: [],
            requestBodyContentType: "application/json",
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
    ["listGithubInstallations", {
            name: "listGithubInstallations",
            description: `List the GitHub App installations your GitHub account can see.`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/integrations/github/installations",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listWorkspaces", {
            name: "listWorkspaces",
            description: `List workspaces for the authenticated user`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/workspaces",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createWorkspace", {
            name: "createWorkspace",
            description: `Create a workspace (requires full scope)`,
            inputSchema: { "type": "object", "properties": { "requestBody": { "type": "object", "properties": { "name": { "type": "string", "minLength": 1, "maxLength": 60 }, "slug": { "type": "string", "maxLength": 40, "pattern": "^[a-z0-9][a-z0-9-]*$" }, "hues": { "type": "array", "prefixItems": [{ "type": "integer", "minimum": 0, "exclusiveMaximum": 360 }, { "type": "integer", "minimum": 0, "exclusiveMaximum": 360 }] }, "iconUrl": { "type": "string", "maxLength": 8000000 } }, "required": ["name", "slug", "hues"], "description": "The JSON request body." } } },
            method: "post",
            pathTemplate: "/api/workspaces",
            executionParameters: [],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getWorkspace", {
            name: "getWorkspace",
            description: `Get a workspace by slug`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deleteWorkspace", {
            name: "deleteWorkspace",
            description: `Delete a workspace (requires full scope)`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateWorkspace", {
            name: "updateWorkspace",
            description: `Update a workspace (requires full scope)`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "name": { "type": "string", "minLength": 1, "maxLength": 60 }, "slug": { "type": "string", "maxLength": 40, "pattern": "^[a-z0-9][a-z0-9-]*$" }, "hues": { "type": "array", "prefixItems": [{ "type": "integer", "minimum": 0, "exclusiveMaximum": 360 }, { "type": "integer", "minimum": 0, "exclusiveMaximum": 360 }] }, "iconUrl": { "anyOf": [{ "type": "string", "maxLength": 8000000 }, { "type": "null" }] }, "paymentMethodId": { "anyOf": [{ "type": "string", "maxLength": 255, "pattern": "^pm_" }, { "type": "null" }] }, "plan": { "description": "Moves a free or trial workspace to the paid plan. Its apps are billed from then on, which needs a card, and it can have members. There's no way back to free or trial.", "type": "string", "const": "paid" } }, "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "patch",
            pathTemplate: "/api/workspaces/{workspaceSlug}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["inspectSource", {
            name: "inspectSource",
            description: `Inspect a source and preview its template`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "source": { "oneOf": [{ "type": "object", "properties": { "type": { "type": "string", "const": "git" }, "repoUrl": { "type": "string", "minLength": 1, "maxLength": 500 }, "branch": { "type": "string", "maxLength": 255 }, "subdir": { "type": "string", "maxLength": 255 }, "autoUpdate": { "description": "Deploy every push to the branch: on unless set, except for development apps", "type": "boolean" }, "branchTracking": { "type": "object", "properties": { "mode": { "type": "string", "enum": ["off", "all", "match"] }, "pattern": { "type": "string", "maxLength": 255 } }, "required": ["mode"] }, "profiles": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]+$" } } }, "required": ["type", "repoUrl"] }, { "type": "object", "properties": { "type": { "type": "string", "const": "upload" }, "uploadId": { "type": "string", "format": "uuid", "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$" }, "subdir": { "type": "string", "maxLength": 255 }, "profiles": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]+$" } } }, "required": ["type"] }, { "type": "object", "properties": { "type": { "type": "string", "const": "catalog" }, "name": { "type": "string", "minLength": 1, "maxLength": 80 }, "autoUpdate": { "description": "Install new versions of the template automatically: checked hourly, and an update that would change the app's price or type waits", "type": "boolean" }, "profiles": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]+$" } } }, "required": ["type", "name"] }], "type": "object" }, "env": { "type": "string", "enum": ["production", "preview", "development"] } }, "required": ["source"], "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/inspect",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listImportableServices", {
            name: "listImportableServices",
            description: `Lists the projects and services the provider token can see, each marked importable or not, with the reason. The token is used for this call only and never stored. Import one with importProviderService.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "provider": { "type": "string", "enum": ["railway", "render", "vercel"] }, "requestBody": { "type": "object", "properties": { "credentials": { "type": "object", "properties": { "token": { "type": "string", "minLength": 1, "maxLength": 4096, "description": "One-shot: used for this call only, never stored. Use the narrowest token the provider offers - a Railway project token, a Vercel token scoped to one team with an expiry; Render keys are account-wide." }, "scope": { "description": "Railway workspace id, Render owner id (usr-/tea-), or Vercel team id or slug", "type": "string", "maxLength": 200 } }, "required": ["token"] } }, "required": ["credentials"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "provider"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/import/{provider}/services",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "provider", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["importProviderService", {
            name: "importProviderService",
            description: `Reads one service from the provider and returns what deployApp needs to recreate it: a \`source\` to pass to deployApp as it is, and the service's variables in \`values\`, secrets included. A service that runs an image comes back as an upload staged for it, deleted if no app uses it within three hours. The token is used for this call only and never stored, and nothing is deployed until deployApp is called.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "provider": { "type": "string", "enum": ["railway", "render", "vercel"] }, "requestBody": { "type": "object", "properties": { "credentials": { "type": "object", "properties": { "token": { "type": "string", "minLength": 1, "maxLength": 4096, "description": "One-shot: used for this call only, never stored. Use the narrowest token the provider offers - a Railway project token, a Vercel token scoped to one team with an expiry; Render keys are account-wide." }, "scope": { "description": "Railway workspace id, Render owner id (usr-/tea-), or Vercel team id or slug", "type": "string", "maxLength": 200 } }, "required": ["token"] }, "projectId": { "type": "string", "minLength": 1, "maxLength": 300, "description": "The service to import: an ImportUnit.id from listImportableServices" }, "env": { "type": "string", "enum": ["production", "preview", "development"] } }, "required": ["credentials", "projectId"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "provider"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/import/{provider}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "provider", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createUpload", {
            name: "createUpload",
            description: `Send each file's path and content, or its path and the upload to take it from (fromUpload, as for a picture from generateImage). The response's uploadId goes into deployApp or inspectSource as source { type: "upload", uploadId }. A single .zip file is taken as the whole project. Up to 3000 files and 50 MB; an upload that no app uses within three hours is deleted.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "files": { "minItems": 1, "type": "array", "items": { "anyOf": [{ "type": "object", "properties": { "path": { "type": "string", "minLength": 1, "maxLength": 1024, "description": "Path inside the project, e.g. public/index.html" }, "content": { "type": "string" }, "encoding": { "default": "utf8", "description": "base64 for binary files", "type": "string", "enum": ["utf8", "base64"] } }, "required": ["path", "content"] }, { "type": "object", "properties": { "path": { "type": "string", "minLength": 1, "maxLength": 1024, "description": "Path inside the project, e.g. public/index.html" }, "fromUpload": { "type": "string", "format": "uuid", "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$", "description": "Take the file from another upload in this workspace, such as the uploadId generateImage returned" } }, "required": ["path", "fromUpload"] }] } } }, "required": ["files"], "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/uploads",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["generateImage", {
            name: "generateImage",
            description: `Draws one picture from a prompt and keeps it as a one-file upload. Ship it with a site by putting { path, fromUpload: uploadId } in createUpload; an upload that no app uses within three hours is deleted. At most 40 an hour per account.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "prompt": { "type": "string", "minLength": 1, "maxLength": 4000, "description": "What the picture shows, its style, light and framing. Pictures carry no text." }, "shape": { "default": "landscape", "description": "landscape is 1536×1024, square 1024×1024, portrait 1024×1536", "type": "string", "enum": ["landscape", "square", "portrait"] } }, "required": ["prompt"], "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/images",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deployApp", {
            name: "deployApp",
            description: `Creates the app and starts its first deploy.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "name": { "type": "string", "minLength": 1, "maxLength": 80 }, "region": { "type": "string", "minLength": 1 }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "source": { "oneOf": [{ "type": "object", "properties": { "type": { "type": "string", "const": "git" }, "repoUrl": { "type": "string", "minLength": 1, "maxLength": 500 }, "branch": { "type": "string", "maxLength": 255 }, "subdir": { "type": "string", "maxLength": 255 }, "autoUpdate": { "description": "Deploy every push to the branch: on unless set, except for development apps", "type": "boolean" }, "branchTracking": { "type": "object", "properties": { "mode": { "type": "string", "enum": ["off", "all", "match"] }, "pattern": { "type": "string", "maxLength": 255 } }, "required": ["mode"] }, "profiles": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]+$" } } }, "required": ["type", "repoUrl"] }, { "type": "object", "properties": { "type": { "type": "string", "const": "upload" }, "uploadId": { "type": "string", "format": "uuid", "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$" }, "subdir": { "type": "string", "maxLength": 255 }, "profiles": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]+$" } } }, "required": ["type"] }, { "type": "object", "properties": { "type": { "type": "string", "const": "catalog" }, "name": { "type": "string", "minLength": 1, "maxLength": 80 }, "autoUpdate": { "description": "Install new versions of the template automatically: checked hourly, and an update that would change the app's price or type waits", "type": "boolean" }, "profiles": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]+$" } } }, "required": ["type", "name"] }], "type": "object" }, "port": { "type": "number", "exclusiveMinimum": 0, "maximum": 65535 }, "values": { "type": "object", "propertyNames": { "type": "string" }, "additionalProperties": {} }, "secretKeys": { "description": "Keys in values to store encrypted whatever the source's own env schema says - an import's secret decisions ride here because the deploy re-inspects the source", "maxItems": 500, "type": "array", "items": { "type": "string", "minLength": 1, "maxLength": 200 } }, "buildCmd": { "type": "string", "maxLength": 2000 }, "startCmd": { "type": "string", "maxLength": 2000 }, "scale": { "type": "object", "properties": { "cpu": { "type": "number", "minimum": 0.5, "maximum": 4, "multipleOf": 0.25 }, "memory": { "type": "number", "minimum": 0.5, "maximum": 4, "multipleOf": 0.25 }, "volumes": { "type": "object", "propertyNames": { "type": "string", "minLength": 1, "maxLength": 30 }, "additionalProperties": { "type": "integer", "minimum": 1, "maximum": 1024 } } }, "required": ["cpu", "memory"] }, "backups": { "description": "Managed backups enabled", "type": "boolean" } }, "required": ["region", "source"], "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/deploy",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deleteApp", {
            name: "deleteApp",
            description: `Delete an app and purge its data`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateApp", {
            name: "updateApp",
            description: `Update an app (name / status / version)`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "name": { "type": "string", "minLength": 1, "maxLength": 80 }, "slug": { "type": "string", "minLength": 1, "maxLength": 24, "pattern": "^[a-z0-9][a-z0-9-]*$" }, "status": { "type": "string", "enum": ["running", "degraded", "stopped", "error"] }, "branch": { "type": "string", "minLength": 1, "maxLength": 255 }, "source": { "oneOf": [{ "type": "object", "properties": { "type": { "type": "string", "const": "git" }, "repoUrl": { "type": "string", "minLength": 1, "maxLength": 500 }, "branch": { "type": "string", "maxLength": 255 }, "subdir": { "type": "string", "maxLength": 255 }, "autoUpdate": { "description": "Deploy every push to the branch: on unless set, except for development apps", "type": "boolean" }, "branchTracking": { "type": "object", "properties": { "mode": { "type": "string", "enum": ["off", "all", "match"] }, "pattern": { "type": "string", "maxLength": 255 } }, "required": ["mode"] }, "profiles": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]+$" } } }, "required": ["type", "repoUrl"] }, { "type": "object", "properties": { "type": { "type": "string", "const": "upload" }, "uploadId": { "type": "string", "format": "uuid", "pattern": "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$" }, "subdir": { "type": "string", "maxLength": 255 }, "profiles": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]+$" } } }, "required": ["type"] }, { "type": "object", "properties": { "type": { "type": "string", "const": "catalog" }, "name": { "type": "string", "minLength": 1, "maxLength": 80 }, "autoUpdate": { "description": "Install new versions of the template automatically: checked hourly, and an update that would change the app's price or type waits", "type": "boolean" }, "profiles": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[a-zA-Z0-9][a-zA-Z0-9_.-]+$" } } }, "required": ["type", "name"] }], "type": "object", "description": "A git app's new source: changing its repoUrl, branch or subdir redeploys from it, from the repository's default branch when branch is left out. Other source types can't be changed." }, "tracking": { "type": "object", "properties": { "mode": { "type": "string", "enum": ["off", "all", "match"] }, "pattern": { "type": "string", "maxLength": 255 } }, "required": ["mode"] }, "autoUpdate": { "description": "Git apps deploy every push to their branch, and template apps install new versions of their template", "type": "boolean" }, "scale": { "type": "object", "properties": { "cpu": { "type": "number", "minimum": 0.5, "maximum": 4, "multipleOf": 0.25 }, "memory": { "type": "number", "minimum": 0.5, "maximum": 4, "multipleOf": 0.25 }, "volumes": { "type": "object", "propertyNames": { "type": "string", "minLength": 1, "maxLength": 30 }, "additionalProperties": { "type": "integer", "minimum": 1, "maximum": 1024 } } }, "required": ["cpu", "memory"] } }, "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "patch",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["redeployApp", {
            name: "redeployApp",
            description: `Redeploy an app (refresh code + roll pods)`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/redeploy",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getSshSession", {
            name: "getSshSession",
            description: `Get the SSH credential for a running container: the GET form of createSshSession.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "component": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "component"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/ssh/session",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "component", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createSshSession", {
            name: "createSshSession",
            description: `Create a short-lived SSH session credential for a running container.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "component": { "type": "string", "minLength": 1 } }, "required": ["component"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/ssh/session",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["execCommand", {
            name: "execCommand",
            description: `Run a one-off shell command in a running container (kubernetes exec).`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "component": { "type": "string", "minLength": 1 }, "command": { "type": "string", "minLength": 1, "maxLength": 100000 }, "cwd": { "type": "string", "maxLength": 4096 }, "stdin": { "type": "string", "maxLength": 1048576 }, "timeoutMs": { "type": "number", "minimum": 1000, "maximum": 300000 } }, "required": ["component", "command"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/exec",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listBackups", {
            name: "listBackups",
            description: `List an app's backups and its backup settings`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/backups",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateBackups", {
            name: "updateBackups",
            description: `Turn managed backups on or off and set the daily window`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "enabled": { "type": "boolean" }, "window": { "type": "string", "enum": ["12", "16", "20", "auto", "00", "04", "08"] } }, "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "patch",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/backups",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["restoreBackup", {
            name: "restoreBackup",
            description: `Overwrites the app's current volume contents with the snapshot. There is no undo.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "backupId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "backupId"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/backups/{backupId}/restore",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "backupId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listBranches", {
            name: "listBranches",
            description: `Fetched live from GitHub; empty for apps whose source is not git. \`current\` is the branch the app deploys from.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/branches",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["rollbackDeploy", {
            name: "rollbackDeploy",
            description: `Needs a running, build-backed app whose target image is still in the registry. Restarts every service in the instance, database included.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "deployId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "deployId"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/deploys/{deployId}/rollback",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "deployId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["analyzeDeploy", {
            name: "analyzeDeploy",
            description: `The AI reads the failed deploy's log, the failing containers' latest output, the names of the source's files, the compose file and the app's variables (never a secret's value), looks further with the read-only API tools when it needs to, and lists what went wrong. A problem's \`changes\` would fix it: a variable that isn't secret set to a value, a variable renamed (its value moves with it, secret or not), or new scale factors. Nothing is changed: apply them with createVar, updateVar and updateApp, then deploy again. Counts against the caller's 60 AI answers an hour.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "deployId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "deployId"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/deploys/{deployId}/analyze",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "deployId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getVolumeKeys", {
            name: "getVolumeKeys",
            description: `Get S3 and SFTP credentials for one volume or service filesystem. Derived, not stored, so they are stable and need no rotation step. \`volume\` is a name from listVolumes; \`kind\` selects a persistent volume (default) or a service filesystem.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "volume": { "type": "string" }, "kind": { "type": "string", "enum": ["service", "volume"] }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "volume"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/keys",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "volume", "in": "query" }, { "name": "kind", "in": "query" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getDbCredentials", {
            name: "getDbCredentials",
            description: `Read from the running pod's resolved environment at call time, so the container is the source of truth rather than the template. \`component\` is a compose service running a database.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "component": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "component"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/db/credentials",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "component", "in": "query" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getDbSchema", {
            name: "getDbSchema",
            description: `List a database component's schemas and tables`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "component": { "type": "string" }, "schema": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "component"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/db/schema",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "component", "in": "query" }, { "name": "schema", "in": "query" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["runDbQuery", {
            name: "runDbQuery",
            description: `Runs over a real protocol driver, not a shell, and executes whatever is sent — including writes and DDL. Redis and MongoDB take their own command syntax rather than SQL.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "component": { "type": "string", "minLength": 1 }, "sql": { "type": "string", "minLength": 1, "maxLength": 100000 }, "schema": { "type": "string" } }, "required": ["component", "sql"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/db/query",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getGitOverview", {
            name: "getGitOverview",
            description: `Read the working tree of a development app: branch, changes and recent commits. Reads the repository inside the running container by pod exec, so it is ground truth rather than the deploy record. Returns \`{ok:false, reason}\` when the app has no repo, no pod, or no git.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "limit": { "type": "number" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "limit", "in": "query" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["discardGitChanges", {
            name: "discardGitChanges",
            description: `Discard every change at the given paths: edited and deleted files go back to the last commit, and new files are deleted, staged or not. Paths are literal, never patterns. Fails before changing anything if a path has no change, and afterwards, naming what is left, if any of those paths still shows one. The discarded work can't be recovered. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "paths": { "minItems": 1, "maxItems": 500, "type": "array", "items": { "type": "string" }, "description": "Paths relative to the repository root" } }, "required": ["paths"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/discard",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["commitGitChanges", {
            name: "commitGitChanges",
            description: `Commit the given paths, staged or not, and nothing else: changes staged at other paths stay staged. Paths are literal, never patterns, and a deleted path commits its deletion. Fails if any of the paths has no change. Without \`paths\`, commits every change, untracked files included. While a merge is in progress, git can only commit the whole merge, so the staged index is committed and \`paths\` is not used. The commit stays in the app's copy of the repository, which Cloady can't push to the remote. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "message": { "type": "string", "minLength": 1, "maxLength": 4000, "description": "The commit message" }, "paths": { "description": "Commit only these paths, relative to the repository root; omit to commit every change", "minItems": 1, "maxItems": 500, "type": "array", "items": { "type": "string" } } }, "required": ["message"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/commit",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["checkoutGitBranch", {
            name: "checkoutGitBranch",
            description: `Switch the working tree to a branch with \`git switch\`, so the name is never read as a path. A branch that exists only on the remote is checked out tracking it, and \`create\` makes a new branch at the current commit. Refuses when uncommitted changes would be overwritten; other uncommitted changes come along. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "branch": { "type": "string", "minLength": 1, "maxLength": 255, "description": "The branch to switch to" }, "create": { "description": "Create the branch at the current commit first", "type": "boolean" } }, "required": ["branch"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/checkout",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["stageGitFiles", {
            name: "stageGitFiles",
            description: `Add the current contents of the given paths to the index, ready for the next commit. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "paths": { "minItems": 1, "maxItems": 500, "type": "array", "items": { "type": "string" }, "description": "Paths relative to the repository root" } }, "required": ["paths"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/stage",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["unstageGitFiles", {
            name: "unstageGitFiles",
            description: `Take the given paths out of the index; their changes stay in the working tree. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "paths": { "minItems": 1, "maxItems": 500, "type": "array", "items": { "type": "string" }, "description": "Paths relative to the repository root" } }, "required": ["paths"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/unstage",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["mergeGitBranch", {
            name: "mergeGitBranch",
            description: `Merge the named branch into the current one, as a merge commit unless it fast-forwards. Refused while another merge, rebase, revert or cherry-pick is in progress. If the merge fails, it is aborted, the call fails, and the error carries git's report. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "branch": { "type": "string", "minLength": 1, "maxLength": 255, "description": "A branch name" } }, "required": ["branch"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/merge",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["rebaseGitBranch", {
            name: "rebaseGitBranch",
            description: `Replay the current branch's own commits on top of the named branch, rewriting them. Refused while another merge, rebase, revert or cherry-pick is in progress. If the rebase fails, it is aborted, the call fails, and the error carries git's report. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "branch": { "type": "string", "minLength": 1, "maxLength": 255, "description": "A branch name" } }, "required": ["branch"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/rebase",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["revertGitCommit", {
            name: "revertGitCommit",
            description: `Add a new commit that undoes the given commit. Refused while another merge, rebase, revert or cherry-pick is in progress. If the revert fails, it is aborted and the call fails. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "sha": { "type": "string", "minLength": 4, "maxLength": 40, "description": "A commit sha, full or abbreviated" } }, "required": ["sha"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/revert",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["cherryPickGitCommit", {
            name: "cherryPickGitCommit",
            description: `Apply the given commit to the current branch as a new commit. Refused while another merge, rebase, revert or cherry-pick is in progress. If the cherry-pick fails, it is aborted and the call fails. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "sha": { "type": "string", "minLength": 4, "maxLength": 40, "description": "A commit sha, full or abbreviated" } }, "required": ["sha"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/cherry-pick",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["pullGitChanges", {
            name: "pullGitChanges",
            description: `Fetch the current branch's upstream and fast-forward to it. Fails when the branches have diverged or uncommitted changes would be overwritten. A GitHub remote is read with the workspace's GitHub App installation; any other host is read without credentials. Works only on a development app: any other app answers 403 \`read_only\`. Runs git in the app's running container and returns its output.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/pull",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getGitDiff", {
            name: "getGitDiff",
            description: `With no \`sha\`, diffs the working tree. \`path\` narrows it to one file. Large patches come back with \`truncated: true\`.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "sha": { "type": "string" }, "path": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/git/diff",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "sha", "in": "query" }, { "name": "path", "in": "query" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["streamAppStatus", {
            name: "streamAppStatus",
            description: `Read an app's live status: per-service state, capacity waits, in-flight deploy. Returns one status frame. Sending \`Accept: text/event-stream\` instead follows the status live, a frame every five seconds, which never completes on its own.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/status",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["streamAppMetrics", {
            name: "streamAppMetrics",
            description: `Returns one metrics reading; \`network\` and \`requestsPerSec\` are null until a second sample exists, so they are null on a one-shot read. Sending \`Accept: text/event-stream\` instead follows usage live, a frame every five seconds, which never completes on its own.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/metrics",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["streamActiveDeploy", {
            name: "streamActiveDeploy",
            description: `Read the app's in-flight deploy, or its latest when none is running. Returns one \`{ts, deploy}\` frame: the active deploy if one is running, otherwise the most recent, and \`deploy\` is null when the app has never deployed. Sending \`Accept: text/event-stream\` instead follows it live, a frame every two seconds, closing after one terminal frame.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/deploys/active",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["streamDeployLogs", {
            name: "streamDeployLogs",
            description: `Returns one \`{kind:"snapshot", log, status}\` frame — the whole log so far, not a delta: the stored log for a finished deploy, the live build pod's log for the in-flight one. Sending \`Accept: text/event-stream\` instead re-sends a growing snapshot every two seconds; a finished deploy sends one frame and closes, the in-flight one keeps the connection open after it ends, so close it yourself once a frame carries \`final: true\`.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "deployId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "deployId"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/deploys/{deployId}/logs",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "deployId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listDeploys", {
            name: "listDeploys",
            description: `List an app's deploys`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/deploys",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listVars", {
            name: "listVars",
            description: `List environment variables and credentials for an app`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/vars",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createVar", {
            name: "createVar",
            description: `Create a new environment variable or credential`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "key": { "type": "string", "maxLength": 80, "pattern": "^[A-Z_][A-Z0-9_]*$" }, "value": { "type": "string", "maxLength": 4096 }, "isSecret": { "type": "boolean" } }, "required": ["key", "value"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/vars",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["importVars", {
            name: "importVars",
            description: `Bulk-create environment variables, skipping keys already set`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "entries": { "minItems": 1, "maxItems": 500, "type": "array", "items": { "type": "object", "properties": { "key": { "type": "string", "maxLength": 80 }, "value": { "type": "string", "maxLength": 4096 }, "isSecret": { "type": "boolean" } }, "required": ["key", "value"] } } }, "required": ["entries"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/vars/import",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deleteVar", {
            name: "deleteVar",
            description: `Delete an environment variable or credential`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "varId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "varId"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/vars/{varId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "varId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateVar", {
            name: "updateVar",
            description: `Change a variable's value, whether it is secret, or its name. A new name keeps the value, so a secret can be renamed without sending it again; a name another variable has is refused.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "varId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "key": { "type": "string", "maxLength": 80, "pattern": "^[A-Z_][A-Z0-9_]*$" }, "value": { "type": "string", "maxLength": 4096 }, "isSecret": { "type": "boolean" } }, "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug", "varId"] },
            method: "patch",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/vars/{varId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "varId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["revealVar", {
            name: "revealVar",
            description: `Reveal the decrypted value of a secret variable`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "varId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "varId"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/vars/{varId}/reveal",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "varId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listAppDomains", {
            name: "listAppDomains",
            description: `List all domains for an app in a workspace`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/domains",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createDomain", {
            name: "createDomain",
            description: `Create a new domain for an app`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "host": { "type": "string", "pattern": "^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$" }, "isPrimary": { "type": "boolean" }, "redirectTo": { "anyOf": [{ "type": "string", "pattern": "^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$" }, { "type": "null" }] }, "port": { "anyOf": [{ "type": "integer", "exclusiveMinimum": 0, "maximum": 65535 }, { "type": "null" }] } }, "required": ["host"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/domains",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deleteDomain", {
            name: "deleteDomain",
            description: `Delete a domain from an app`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "domainId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "domainId"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/domains/{domainId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "domainId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateDomain", {
            name: "updateDomain",
            description: `Update a domain configuration`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "domainId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "redirectTo": { "anyOf": [{ "type": "string", "pattern": "^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$" }, { "type": "null" }] } }, "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug", "domainId"] },
            method: "patch",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/domains/{domainId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "domainId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listCertStatuses", {
            name: "listCertStatuses",
            description: `List TLS certificate statuses for app domains`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/domains/certs",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readServiceLogs", {
            name: "readServiceLogs",
            description: `Returns the last 200 log lines of one container as \`{container, state, logs}\`; \`state\` is \`no-pod\` when nothing is running. \`serviceName\` is a compose service. Sending \`Accept: text/event-stream\` instead follows the log live as server-sent events, one bare \`data:\` frame per line, which never completes on its own.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/logs",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getAppServices", {
            name: "getAppServices",
            description: `List all services in an app instance`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createAppDeploy", {
            name: "createAppDeploy",
            description: `Trigger a new deployment for an app`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "commitMsg": { "type": "string", "maxLength": 2000 }, "sha": { "type": "string", "maxLength": 64 }, "author": { "type": "string", "maxLength": 80 } }, "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/deploy",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listVolumes", {
            name: "listVolumes",
            description: `List an app's volumes and service filesystems`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/volumes",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["transferApp", {
            name: "transferApp",
            description: `Transfer an app to another workspace`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "targetWorkspaceSlug": { "type": "string", "minLength": 1, "maxLength": 80 }, "region": { "type": "string", "minLength": 1, "maxLength": 40 } }, "required": ["targetWorkspaceSlug"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/transfer",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getWorkspaceBilling", {
            name: "getWorkspaceBilling",
            description: `Get workspace billing info`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/billing",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listWorkspaceMembers", {
            name: "listWorkspaceMembers",
            description: `List workspace members`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/members",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listWorkspaceInvitations", {
            name: "listWorkspaceInvitations",
            description: `List pending workspace invitations`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/invitations",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createWorkspaceInvitation", {
            name: "createWorkspaceInvitation",
            description: `Send workspace invitation`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "email": { "type": "string", "format": "email", "pattern": "^(?!\\.)(?!.*\\.\\.)([A-Za-z0-9_'+\\-\\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\\-]*\\.)+[A-Za-z]{2,}$" }, "role": { "type": "string", "enum": ["owner", "admin", "developer", "viewer"] } }, "required": ["email"], "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/invitations",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["revokeWorkspaceInvitation", {
            name: "revokeWorkspaceInvitation",
            description: `Revoke workspace invitation`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "invitationId": { "type": "string" } }, "required": ["workspaceSlug", "invitationId"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/invitations/{invitationId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "invitationId", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["transferWorkspaceOwnership", {
            name: "transferWorkspaceOwnership",
            description: `Transfer workspace ownership`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "targetUserId": { "type": "string", "minLength": 1, "maxLength": 80 } }, "required": ["targetUserId"], "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/transfer",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listWorkspaceDomains", {
            name: "listWorkspaceDomains",
            description: `Every custom domain the workspace's applications serve, and every domain registered through Cloady, with its renewal details, whether or not an application serves it.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/domains",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listDnsRecords", {
            name: "listDnsRecords",
            description: `The DNS records of a domain registered through Cloady in this workspace, or of an application's own address under cloady.io (\`<app>-<hash>-<workspace>.cloady.io\`, as its endpoints show it). A registration starts with A and AAAA records for the domain and \`*\` pointing at Cloady; an address starts with none, since a wildcard serves it. Records with \`managed\` set are Cloady's: they keep the domain or address pointing at your applications and can't be changed or deleted. Answers 409 when a registered domain uses its own nameservers, whose records live there.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "domain": { "type": "string" } }, "required": ["workspaceSlug", "domain"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/domains/{domain}/records",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "domain", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createDnsRecord", {
            name: "createDnsRecord",
            description: `Adds a record to a domain registered through Cloady in this workspace, or under an application's cloady.io address. On a registered domain, A, AAAA, ALIAS and CNAME records on the domain itself and on \`*\` are Cloady's. Under an address, records go on a name below it, like \`mail\` or \`_verify\`, and ALIAS, CAA and NS aren't allowed; the first one also gives the address itself a CNAME to Cloady, because a name with records below it no longer matches the wildcard. Records reach the internet within the TTL; a record the registrar refuses, such as a CNAME beside other records on the same name, answers 400 with its reason. Needs the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "domain": { "type": "string" }, "requestBody": { "type": "object", "properties": { "name": { "type": "string", "maxLength": 200, "pattern": "^$|^\\*$|^(\\*\\.)?[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?(?:\\.[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?)*$", "description": "The subdomain, like `www`; empty for the domain itself, `*` for every subdomain" }, "type": { "type": "string", "enum": ["A", "AAAA", "CNAME", "ALIAS", "MX", "TXT", "NS", "SRV", "CAA"] }, "content": { "type": "string", "minLength": 1, "maxLength": 4096 }, "ttl": { "description": "Seconds, 600 unless set", "type": "number", "minimum": 600, "maximum": 86400 }, "prio": { "description": "Priority for MX and SRV records", "type": "number", "minimum": 0, "maximum": 65535 } }, "required": ["name", "type", "content"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "domain"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/domains/{domain}/records",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "domain", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateDnsRecord", {
            name: "updateDnsRecord",
            description: `Replaces a record's name, type, content, TTL and priority under the same rules as createDnsRecord. Answers 409 for a record Cloady manages. Needs the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "domain": { "type": "string" }, "recordId": { "type": "string" }, "requestBody": { "type": "object", "properties": { "name": { "type": "string", "maxLength": 200, "pattern": "^$|^\\*$|^(\\*\\.)?[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?(?:\\.[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?)*$", "description": "The subdomain, like `www`; empty for the domain itself, `*` for every subdomain" }, "type": { "type": "string", "enum": ["A", "AAAA", "CNAME", "ALIAS", "MX", "TXT", "NS", "SRV", "CAA"] }, "content": { "type": "string", "minLength": 1, "maxLength": 4096 }, "ttl": { "description": "Seconds, 600 unless set", "type": "number", "minimum": 600, "maximum": 86400 }, "prio": { "description": "Priority for MX and SRV records", "type": "number", "minimum": 0, "maximum": 65535 } }, "required": ["name", "type", "content"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "domain", "recordId"] },
            method: "put",
            pathTemplate: "/api/workspaces/{workspaceSlug}/domains/{domain}/records/{recordId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "domain", "in": "path" }, { "name": "recordId", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deleteDnsRecord", {
            name: "deleteDnsRecord",
            description: `Deletes a record from a domain registered through Cloady in this workspace, or from under an application's cloady.io address. Answers 409 for a record Cloady manages. Needs the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "domain": { "type": "string" }, "recordId": { "type": "string" } }, "required": ["workspaceSlug", "domain", "recordId"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/domains/{domain}/records/{recordId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "domain", "in": "path" }, { "name": "recordId", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["registerDomain", {
            name: "registerDomain",
            description: `Registers a domain for its registry's minimum term, usually a year, charged to the workspace's card: the owner's account card, or the workspace's own when one is pinned. The registrant becomes the domain's legal owner, and the registry may email them to confirm the address. WHOIS privacy and auto-renew are on unless set to false. Without \`nameservers\`, Cloady points the domain and every subdomain at Cloady, so attaching any of them to an application with createDomain needs no DNS change. \`dryRun\` quotes the price and checks the name can be registered here without charging; premium names, orders over $100 and extensions whose registry needs more than a contact can't be. A card the bank wants to authenticate answers 402 \`payment_action_required\` with \`clientSecret\`, \`paymentIntentId\` and \`publishableKey\` in \`details\`: confirm it with Stripe.js, then repeat the request with \`paymentIntentId\`. If registration fails after the charge, the charge is refunded. Needs the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "domain": { "type": "string", "pattern": "^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$", "description": "The domain to register, like acme.dev" }, "privacy": { "description": "Hide the registrant's name, email and address from public WHOIS; on unless false", "type": "boolean" }, "autoRenew": { "description": "Renew a year at a time before it expires, charged to the workspace's card; on unless false", "type": "boolean" }, "nameservers": { "description": "Your own nameservers. Without them Cloady points the domain and every subdomain at Cloady", "minItems": 2, "maxItems": 13, "type": "array", "items": { "type": "string", "pattern": "^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$" } }, "registrant": { "description": "The domain's legal owner, sent to the registry. Required unless dryRun", "type": "object", "properties": { "firstName": { "type": "string", "minLength": 1, "maxLength": 100 }, "lastName": { "type": "string", "minLength": 1, "maxLength": 100 }, "organization": { "type": "string", "maxLength": 200 }, "email": { "type": "string" }, "phone": { "type": "string", "pattern": "^\\+[1-9]\\d{6,14}$" }, "address1": { "type": "string", "minLength": 1, "maxLength": 200 }, "address2": { "type": "string", "maxLength": 200 }, "city": { "type": "string", "minLength": 1, "maxLength": 100 }, "state": { "type": "string", "maxLength": 100 }, "postalCode": { "type": "string", "minLength": 1, "maxLength": 20 }, "country": { "type": "string", "pattern": "^[A-Z]{2}$" } }, "required": ["firstName", "lastName", "email", "phone", "address1", "city", "postalCode", "country"] }, "paymentIntentId": { "description": "The payment from an earlier payment_action_required answer, once its authentication is done", "type": "string", "pattern": "^pi_" }, "dryRun": { "description": "Quote the price and check the name can be registered here, without charging or registering", "type": "boolean" } }, "required": ["domain"], "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/registrations",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listWorkspaceVolumes", {
            name: "listWorkspaceVolumes",
            description: `List a workspace's volumes and service filesystems`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/volumes",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listWorkspaceIntegrations", {
            name: "listWorkspaceIntegrations",
            description: `List workspace integrations and provider status`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/integrations",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getWorkspaceSso", {
            name: "getWorkspaceSso",
            description: `\`redirectUri\` is what to register at the provider; \`txtValue\` is the TXT record the domain needs at \`_cloady.<domain>\` before it can be saved.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/sso",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["setWorkspaceSso", {
            name: "setWorkspaceSso",
            description: `Connect an OpenID Connect identity provider for single sign-on. Refuses a domain whose \`_cloady.<domain>\` TXT record doesn't carry the workspace's \`txtValue\` yet, so a saved connection is always live. Anyone the provider signs in with an email at the domain joins the workspace as a developer. Omit \`clientSecret\` to keep the stored one. Requires admin.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "domain": { "type": "string", "pattern": "^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,}$" }, "issuer": { "type": "string", "format": "uri" }, "clientId": { "type": "string", "minLength": 1, "maxLength": 500 }, "clientSecret": { "type": "string", "minLength": 1, "maxLength": 2000 } }, "required": ["domain", "issuer", "clientId"], "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "put",
            pathTemplate: "/api/workspaces/{workspaceSlug}/sso",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deleteWorkspaceSso", {
            name: "deleteWorkspaceSso",
            description: `Remove single sign-on from the workspace`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/sso",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["linkGithubIntegration", {
            name: "linkGithubIntegration",
            description: `Link GitHub installation to workspace`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "installationId": { "type": "string", "minLength": 1, "maxLength": 40 } }, "required": ["installationId"], "description": "The JSON request body." } }, "required": ["workspaceSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/integrations/github",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["disconnectGithubIntegration", {
            name: "disconnectGithubIntegration",
            description: `Disconnect GitHub integration from workspace`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/integrations/github",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listGithubRepos", {
            name: "listGithubRepos",
            description: `Search GitHub repositories`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "q": { "type": "string" }, "limit": { "type": "number" }, "installationId": { "type": "string" } }, "required": ["workspaceSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/integrations/github/repos",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "q", "in": "query" }, { "name": "limit", "in": "query" }, { "name": "installationId", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listTokens", {
            name: "listTokens",
            description: `List the authenticated user's API tokens`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/me/tokens",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createToken", {
            name: "createToken",
            description: `Create a new API token for the current user`,
            inputSchema: { "type": "object", "properties": { "requestBody": { "type": "object", "properties": { "name": { "type": "string", "minLength": 1, "maxLength": 80 }, "scope": { "type": "string", "enum": ["full", "deploy", "read"], "default": "full" }, "expires": { "default": "never", "type": "string", "enum": ["never", "30d", "90d", "1y"] } }, "required": ["name"], "description": "The JSON request body." } } },
            method: "post",
            pathTemplate: "/api/me/tokens",
            executionParameters: [],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["revokeToken", {
            name: "revokeToken",
            description: `Revoke an API token`,
            inputSchema: { "type": "object", "properties": { "id": { "type": "string" } }, "required": ["id"] },
            method: "delete",
            pathTemplate: "/api/me/tokens/{id}",
            executionParameters: [{ "name": "id", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getAccountBilling", {
            name: "getAccountBilling",
            description: `Get account billing information including payment methods and invoices.`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/me/billing",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["startCardSetup", {
            name: "startCardSetup",
            description: `Create a SetupIntent for saving a card with the inline payment element. Returns a \`clientSecret\` that Stripe's payment element exchanges for a saved card in the browser. The secret alone cannot charge anything or read existing cards, and it is scoped to the caller's own Stripe customer.`,
            inputSchema: { "type": "object", "properties": {} },
            method: "post",
            pathTemplate: "/api/me/billing/payment-method",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getUserBillingState", {
            name: "getUserBillingState",
            description: `Get the account's shared free allowance and payment method status.`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/me/billing-state",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getNotificationPreferences", {
            name: "getNotificationPreferences",
            description: `Get notification preferences for the current user`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/me/notifications",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateNotificationPreferences", {
            name: "updateNotificationPreferences",
            description: `Update notification preferences for the current user`,
            inputSchema: { "type": "object", "properties": { "requestBody": { "type": "object", "properties": { "deploys": { "description": "Deploy result emails: off, failures only, failures plus the deploy that fixes one, or every deploy. An app's first live deploy is always emailed", "type": "string", "enum": ["off", "failures", "fixes", "all"] }, "tickets": { "type": "boolean" }, "replies": { "type": "boolean" }, "incidents": { "type": "boolean" }, "billing": { "type": "boolean" }, "weekly": { "type": "boolean" }, "product": { "type": "boolean" } }, "description": "The JSON request body." } } },
            method: "patch",
            pathTemplate: "/api/me/notifications",
            executionParameters: [],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getSecurityState", {
            name: "getSecurityState",
            description: `Read the account's sign-in settings`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/me/security",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listTickets", {
            name: "listTickets",
            description: `List support tickets for the current user`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/me/tickets",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createTicket", {
            name: "createTicket",
            description: `The AI answers the ticket first, and each new message from its author, until someone from the Cloady team replies. The team reads every ticket.`,
            inputSchema: { "type": "object", "properties": { "requestBody": { "type": "object", "properties": { "subject": { "type": "string", "minLength": 1, "maxLength": 160 }, "topic": { "default": "general", "type": "string", "minLength": 1, "maxLength": 40 }, "body": { "type": "string", "minLength": 1, "maxLength": 8000 }, "userId": { "type": "string", "minLength": 1, "maxLength": 80 } }, "required": ["subject", "body"], "description": "The JSON request body." } } },
            method: "post",
            pathTemplate: "/api/me/tickets",
            executionParameters: [],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getTicket", {
            name: "getTicket",
            description: `Get a single support ticket with all messages`,
            inputSchema: { "type": "object", "properties": { "id": { "type": "string" } }, "required": ["id"] },
            method: "get",
            pathTemplate: "/api/me/tickets/{id}",
            executionParameters: [{ "name": "id", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateTicket", {
            name: "updateTicket",
            description: `Update ticket status or mark as read`,
            inputSchema: { "type": "object", "properties": { "id": { "type": "string" }, "requestBody": { "type": "object", "properties": { "status": { "type": "string", "enum": ["open", "resolved"] }, "read": { "type": "boolean", "const": true } }, "description": "The JSON request body." } }, "required": ["id"] },
            method: "patch",
            pathTemplate: "/api/me/tickets/{id}",
            executionParameters: [{ "name": "id", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["addTicketMessage", {
            name: "addTicketMessage",
            description: `Add a message to a support ticket`,
            inputSchema: { "type": "object", "properties": { "id": { "type": "string" }, "requestBody": { "type": "object", "properties": { "body": { "type": "string", "minLength": 1, "maxLength": 8000 } }, "required": ["body"], "description": "The JSON request body." } }, "required": ["id"] },
            method: "post",
            pathTemplate: "/api/me/tickets/{id}/messages",
            executionParameters: [{ "name": "id", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["enableTotp", {
            name: "enableTotp",
            description: `Takes the key from startTotpSetup and a current code from the app. From then on every sign-in asks for a code from the app.`,
            inputSchema: { "type": "object", "properties": { "requestBody": { "type": "object", "properties": { "secret": { "type": "string", "pattern": "^[A-Z2-7]{32}$" }, "code": { "type": "string", "pattern": "^\\d{6}$" } }, "required": ["secret", "code"], "description": "The JSON request body." } } },
            method: "put",
            pathTemplate: "/api/me/security/totp",
            executionParameters: [],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["startTotpSetup", {
            name: "startTotpSetup",
            description: `Returns a new key and its otpauth:// link for a QR code that Google Authenticator or any authenticator app scans. Nothing is saved until enableTotp confirms a code from the app. Answers 409 \`totp_enabled\` while an app is already on.`,
            inputSchema: { "type": "object", "properties": {} },
            method: "post",
            pathTemplate: "/api/me/security/totp",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["disableTotp", {
            name: "disableTotp",
            description: `Turn off sign-in codes from an authenticator app`,
            inputSchema: { "type": "object", "properties": {} },
            method: "delete",
            pathTemplate: "/api/me/security/totp",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["streamTicketMessages", {
            name: "streamTicketMessages",
            description: `Returns one frame. Sending \`Accept: text/event-stream\` instead follows the thread live, every 2.5 seconds, which stops only when the ticket disappears.`,
            inputSchema: { "type": "object", "properties": { "id": { "type": "string" } }, "required": ["id"] },
            method: "get",
            pathTemplate: "/api/me/tickets/{id}/stream",
            executionParameters: [{ "name": "id", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["checkWorkspaceSlug", {
            name: "checkWorkspaceSlug",
            description: `Returns the slug that would actually be used; \`suffixed\` is true when the requested one was taken and a numeric suffix was added.`,
            inputSchema: { "type": "object", "properties": { "slug": { "type": "string" } }, "required": ["slug"] },
            method: "get",
            pathTemplate: "/api/slug-check",
            executionParameters: [{ "name": "slug", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listTemplates", {
            name: "listTemplates",
            description: `Search, filter, sort and page the template catalog. Public: no token needed. \`total\` counts every match, and \`categories\` counts the matches in each category with every other filter applied. Omit \`limit\` for every match.`,
            inputSchema: { "type": "object", "properties": { "q": { "type": "string", "maxLength": 100 }, "category": { "type": "string", "maxLength": 60 }, "price": { "type": "string", "enum": ["free", "paid"] }, "maxPrice": { "type": "number", "minimum": 0, "maximum": 9007199254740991 }, "minRating": { "type": "number", "minimum": 0, "maximum": 5 }, "singleService": { "type": "boolean" }, "withDatabase": { "type": "boolean" }, "updatedThisWeek": { "type": "boolean" }, "sort": { "default": "popular", "type": "string", "enum": ["popular", "rating", "updated", "price", "name"] }, "offset": { "default": 0, "type": "number", "minimum": 0, "maximum": 9007199254740991 }, "limit": { "type": "number", "minimum": 1, "maximum": 500 } } },
            method: "get",
            pathTemplate: "/api/templates",
            executionParameters: [{ "name": "q", "in": "query" }, { "name": "category", "in": "query" }, { "name": "price", "in": "query" }, { "name": "maxPrice", "in": "query" }, { "name": "minRating", "in": "query" }, { "name": "singleService", "in": "query" }, { "name": "withDatabase", "in": "query" }, { "name": "updatedThisWeek", "in": "query" }, { "name": "sort", "in": "query" }, { "name": "offset", "in": "query" }, { "name": "limit", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
    ["reviewTemplate", {
            name: "reviewTemplate",
            description: `Rate and review a template (one review per account; sending again replaces it).`,
            inputSchema: { "type": "object", "properties": { "slug": { "type": "string" }, "requestBody": { "type": "object", "properties": { "rating": { "type": "number", "minimum": 1, "maximum": 5 }, "body": { "default": "", "type": "string", "maxLength": 2000 } }, "required": ["rating"], "description": "The JSON request body." } }, "required": ["slug"] },
            method: "put",
            pathTemplate: "/api/templates/{slug}/review",
            executionParameters: [{ "name": "slug", "in": "path" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deleteTemplateReview", {
            name: "deleteTemplateReview",
            description: `Delete your review of a template`,
            inputSchema: { "type": "object", "properties": { "slug": { "type": "string" } }, "required": ["slug"] },
            method: "delete",
            pathTemplate: "/api/templates/{slug}/review",
            executionParameters: [{ "name": "slug", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getPricing", {
            name: "getPricing",
            description: `Get public resource pricing and the free allowance`,
            inputSchema: { "type": "object", "properties": {} },
            method: "get",
            pathTemplate: "/api/billing/pricing",
            executionParameters: [],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getInvitation", {
            name: "getInvitation",
            description: `Get invitation details by token`,
            inputSchema: { "type": "object", "properties": { "token": { "type": "string" } }, "required": ["token"] },
            method: "get",
            pathTemplate: "/api/invitations/{token}",
            executionParameters: [{ "name": "token", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["acceptInvitation", {
            name: "acceptInvitation",
            description: `Accept a workspace invitation`,
            inputSchema: { "type": "object", "properties": { "token": { "type": "string" } }, "required": ["token"] },
            method: "post",
            pathTemplate: "/api/invitations/{token}/accept",
            executionParameters: [{ "name": "token", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["declineInvitation", {
            name: "declineInvitation",
            description: `Decline a workspace invitation`,
            inputSchema: { "type": "object", "properties": { "token": { "type": "string" } }, "required": ["token"] },
            method: "post",
            pathTemplate: "/api/invitations/{token}/decline",
            executionParameters: [{ "name": "token", "in": "path" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["queryAppMetrics", {
            name: "queryAppMetrics",
            description: `Runs a PromQL query at one instant against the app's own metrics, kept for 62 days, and returns Prometheus's answer unchanged. Only the app's series are visible, whatever the query selects. Every series carries \`namespace\`, the app's (getWorkspace returns each app's), and most carry \`container\`, the compose service, and \`pod\`. Resources: \`container_cpu_usage_seconds_total\`, \`container_spec_cpu_quota\` / \`container_spec_cpu_period\` (the CPU limit), \`container_memory_working_set_bytes\`, \`container_spec_memory_limit_bytes\`, \`container_fs_reads_bytes_total\`, \`container_fs_writes_bytes_total\`, \`container_oom_events_total\`, and \`container_network_receive_bytes_total\` / \`container_network_transmit_bytes_total\`, which carry only \`pod\`, so match them as \`pod=~"<service>-[a-z0-9]+-[a-z0-9]+"\`. Replicas: \`kube_pod_container_status_ready\`, \`kube_pod_container_status_restarts_total\`, \`kube_pod_container_status_waiting_reason\` and \`kube_pod_container_status_last_terminated_reason\` (\`reason\`), and \`kube_deployment_spec_replicas\` / \`kube_deployment_status_replicas_available\`, whose \`deployment\` is the service. Volumes: \`kubelet_volume_stats_used_bytes\` and \`kubelet_volume_stats_capacity_bytes\`, whose \`persistentvolumeclaim\` is the compose volume (each service's \`volumes\` in getWorkspace). Requests to the service the app's address routes to: \`traefik_service_requests_total\` (\`code\`, \`method\`, \`protocol\`) and \`traefik_service_request_duration_seconds_bucket\` (\`le\`). Uptime checks are \`method="HEAD"\`, so leave them out with \`method!="HEAD"\`, and a scale-to-zero function reports as \`container="<service>-fn"\`. Uptime: \`cloady:probe_success:serving\` (\`kind="auto"\` is the check of the app's address) and \`cloady:service_up:serving\`, each service's availability from 0 to 1. Spans, once the app sends OpenTelemetry traces: \`traces_spanmetrics_calls_total\` and \`traces_spanmetrics_latency_bucket\` (\`span_name\`, \`span_kind\`, \`status_code\`, \`http_status\`). RabbitMQ: \`rabbitmq_detailed_queue_messages_ready\`. Alert rules: \`ALERTS\` (\`alertname\`, \`alertstate\`, \`container\`, \`cloady_metric\`), whose \`alertstate="firing"\` samples are the app's incident history. queryAppMetricsRange runs a query over a range. A query the store refuses comes back with the store's own status and \`error\`. The path is the store's own, so a Grafana data source can point here too.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "query": { "type": "string", "minLength": 1, "description": "A PromQL expression" }, "time": { "description": "When to evaluate the query, as Unix seconds or RFC 3339; now when absent", "type": "string" } }, "required": ["workspaceSlug", "appSlug", "query"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/prometheus/api/v1/query",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "query", "in": "query" }, { "name": "time", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["queryAppMetricsRange", {
            name: "queryAppMetricsRange",
            description: `Runs a PromQL query at every step of a range against the app's own metrics, kept for 62 days, and returns Prometheus's answer unchanged: one \`matrix\` series per label set. Only the app's series are visible. The labels and series are queryAppMetrics'. A query the store refuses comes back with the store's own status and \`error\`. The path is the store's own, so a Grafana data source can point here too.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "query": { "type": "string", "minLength": 1, "description": "A PromQL expression" }, "start": { "type": "string", "description": "Start of the range, as Unix seconds or RFC 3339" }, "end": { "type": "string", "description": "End of the range, as Unix seconds or RFC 3339" }, "step": { "type": "string", "description": "Seconds between points, or a duration such as `5m`; at most 11,000 points per series" } }, "required": ["workspaceSlug", "appSlug", "query", "start", "end", "step"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/prometheus/api/v1/query_range",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "query", "in": "query" }, { "name": "start", "in": "query" }, { "name": "end", "in": "query" }, { "name": "step", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["queryAppLogs", {
            name: "queryAppLogs",
            description: `Runs a LogQL query over the app's own logs, kept for seven days, and returns Loki's answer unchanged: lines for a log query, series for a metric query. Streams: \`{container="<service>"}\` is each compose service's own output, with \`pod\` and a \`detected_level\` (error, critical, fatal, warn, info, debug, trace or unknown) to filter on as \`| detected_level=~"error|critical|fatal"\`; \`{container="_events"}\` holds the Kubernetes events about the app's objects as JSON (\`kind\`, \`name\`, \`reason\`, \`type\`, \`msg\`, \`count\`); \`{container="_access", service="<service>"}\` is the ingress access log of the service the app's address routes to, as Traefik's JSON (\`RequestMethod\`, \`RequestPath\`, \`DownstreamStatus\`, \`Duration\` in nanoseconds, \`request_User-Agent\`), with \`route\`, \`method\` and \`status\` as fields; and \`{container="_rum", kind="pageview"}\` with kinds \`vital\`, \`error\`, \`net\`, \`signal\`, \`custom\` and \`session\` holds browser monitoring, with \`page\`, \`session\`, \`device\`, \`browser\`, \`os\` and \`country\` as fields. Session recordings are kept apart: getBrowserSessionReplay reads them, with the developer role. A query the store refuses comes back with the store's own status and \`error\`. The path is the store's own, so a Grafana data source can point here too.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "query": { "type": "string", "minLength": 1, "description": "A LogQL query: a log query returns lines, a metric query such as `sum by (detected_level) (count_over_time({container=\"web\"} [5m]))` returns series" }, "start": { "description": "Start of the range, as Unix seconds, Unix nanoseconds or RFC 3339; an hour before `end` when absent", "type": "string" }, "end": { "description": "End of the range; now when absent", "type": "string" }, "limit": { "description": "Most lines to return for a log query, 100 when absent", "type": "string" }, "direction": { "description": "`backward`, the default, returns the newest lines first", "type": "string", "enum": ["backward", "forward"] }, "step": { "description": "Seconds between points of a metric query, or a duration such as `1m`", "type": "string" } }, "required": ["workspaceSlug", "appSlug", "query"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/loki/api/v1/query_range",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "query", "in": "query" }, { "name": "start", "in": "query" }, { "name": "end", "in": "query" }, { "name": "limit", "in": "query" }, { "name": "direction", "in": "query" }, { "name": "step", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["queryWorkspaceMetrics", {
            name: "queryWorkspaceMetrics",
            description: `Runs a PromQL query at one instant across the metrics of every app in the workspace, or only those in \`env\` and \`region\`, and returns Prometheus's answer unchanged. Group by \`namespace\` to tell the apps apart. The labels and series are queryAppMetrics'. A query the store refuses comes back with the store's own status and \`error\`. The path is the store's own, so a Grafana data source can point here too.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"], "description": "Only the apps in this env; every env when absent" }, "region": { "description": "Only the apps in this region; every region when absent", "type": "string" }, "query": { "type": "string", "minLength": 1, "description": "A PromQL expression" }, "time": { "description": "When to evaluate the query, as Unix seconds or RFC 3339; now when absent", "type": "string" } }, "required": ["workspaceSlug", "query"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/prometheus/api/v1/query",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "query", "in": "query" }, { "name": "time", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getBrowserMonitor", {
            name: "getBrowserMonitor",
            description: `Returns the app's public browser key, the script URL and the hosts allowed to send beacons, from which the snippet is built, when the newest beacon arrived and the settings its snippet carries, the tag Cloady adds at the edge if it adds one, and LCP p75 and active sessions over the range once pages send beacons. Browser monitoring is on while the app's pages carry the snippet, whose own attributes set replay share, masking and the conversion goal, or while Cloady adds it at the edge, whose settings are the one thing stored: the app variable CLOADY_BROWSER_MONITORING.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "range": { "default": "1h", "description": "How far back to look; the answer has 30 to 96 points across it", "type": "string", "enum": ["15m", "1h", "6h", "24h", "7d"] } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/browser",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "range", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateBrowserMonitor", {
            name: "updateBrowserMonitor",
            description: `Makes Cloady add the browser monitoring script tag before \`</head>\` of every HTML page the app's address and custom domains serve, with no code change or redeploy, or stop adding it with \`edge: null\`. The settings are kept in the app variable CLOADY_BROWSER_MONITORING and apply on the next page load; no service restarts. A page whose head already carries the script keeps its own. Answers 400 when the app has no web address, and 502 when the settings were saved but the app couldn't be reconciled, which repeating a request that sets \`edge\` retries. Needs the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "edge": { "anyOf": [{ "type": "object", "properties": { "replay": { "type": "integer", "minimum": 0, "maximum": 100, "description": "Percentage of sessions recorded for replay" }, "mask": { "type": "string", "enum": ["text", "inputs"], "description": "`text` masks every text node and input in recordings, `inputs` masks input values only" }, "goal": { "anyOf": [{ "type": "string", "maxLength": 200, "pattern": "^\\/\\S*$" }, { "type": "null" }], "description": "Path of the page whose view counts as a conversion, `*` matching any characters, or null" } }, "required": ["replay", "mask", "goal"] }, { "type": "null" }], "description": "The settings of the tag Cloady adds at the edge, or null to stop adding it" } }, "required": ["edge"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "put",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/browser",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getBrowserSessionReplay", {
            name: "getBrowserSessionReplay",
            description: `Returns the session's recording as compressed rrweb segments, masked in the visitor's browser. Recordings are kept for 72 hours, apart from the app's other logs, so queryAppLogs cannot read them. A long session can return several megabytes. Needs the developer role, since recordings show what the app's visitors saw.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "sessionId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "sessionId"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/browser/sessions/{sessionId}/replay",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "sessionId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getAppTracing", {
            name: "getAppTracing",
            description: `Returns the app's server monitoring mode, the OpenTelemetry variables each compose service gets while it is on, the agent Cloady loads into each service in \`auto\` mode and what it adds at start, and which services have sent spans in the last 7 days. In \`manual\` mode spans need an OpenTelemetry SDK or agent in the app's own code.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/tracing",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateAppTracing", {
            name: "updateAppTracing",
            description: `Turns OpenTelemetry tracing on or off for the app. \`manual\` and \`auto\` add the app variables OTEL_EXPORTER_OTLP_ENDPOINT, OTEL_EXPORTER_OTLP_PROTOCOL, OTEL_EXPORTER_OTLP_COMPRESSION, OTEL_RESOURCE_ATTRIBUTES, OTEL_METRICS_EXPORTER and OTEL_LOGS_EXPORTER, which point an OpenTelemetry SDK at Cloady's trace store, and each service also gets OTEL_SERVICE_NAME. \`auto\` also writes CLOADY_SERVER_MONITORING, the agent for each service (\`web=node,worker=python\`), and Cloady loads that OpenTelemetry agent into the service when it starts, with no code change. \`agents\` sets the agent of each service it names, null removing it, and the other services keep the agents CLOADY_SERVER_MONITORING already lists (none unless the app is already in \`auto\` mode); without \`agents\` Cloady detects what each service runs and picks every agent itself. \`off\` deletes them all. The app is reconciled: turning it on or off restarts its running services once, and changing agents restarts only the services whose agent changed; a request that changes nothing restarts nothing. Answers 400 for a service the app doesn't have, and 502 when the variables were saved but the app couldn't be reconciled, which repeating a \`manual\` or \`auto\` request retries. Needs the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "mode": { "type": "string", "enum": ["off", "manual", "auto"] }, "agents": { "description": "In `auto` mode, the agent for each compose service it names, null to remove that service's agent. Services it leaves out keep the agent CLOADY_SERVER_MONITORING already lists for them. Without it Cloady detects what each service runs and picks every agent itself", "type": "object", "propertyNames": { "type": "string" }, "additionalProperties": { "anyOf": [{ "type": "string", "enum": ["node", "java", "python", "python-musl", "dotnet", "dotnet-musl"], "description": "An OpenTelemetry agent Cloady can load into a service when it starts: `node`, `java`, `python` or `dotnet`, and `python-musl` or `dotnet-musl` for Alpine-based images" }, { "type": "null" }] } } }, "required": ["mode"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "put",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/tracing",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getAppRuntimes", {
            name: "getAppRuntimes",
            description: `Returns what each compose service runs, read from its latest build log, its image's configuration and its start command, and the OpenTelemetry agent Cloady recommends loading into it, or why none. Agents exist for Node.js 18.19 and 20.6 or later, Python 3.10 or later, Java 8 or later and .NET 8 or later. Databases, caches, queues, mail servers, proxies, TCP services and functions aren't inspected. Reads public registries, so it can take a few seconds.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/tracing/runtimes",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["searchServiceTraces", {
            name: "searchServiceTraces",
            description: `Returns a sample of the requests the service handled in the range, one per trace, with their method, route, status and duration, plus the range's request count and median and 95th-percentile duration. Filter on \`route\`, \`method\` and \`status\` (2xx to 5xx, or a code). Needs tracing on for the app and an OpenTelemetry SDK in the service; traces are kept for 7 days. \`serviceName\` is a compose service.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "range": { "default": "1h", "description": "How far back to look; the answer has 30 to 96 points across it", "type": "string", "enum": ["15m", "1h", "6h", "24h", "7d"] }, "filter": { "description": "Filters, each written `<field><op><value>` with op `=`, `!=`, `=~` or `!~`; `=~` and `!~` take a regular expression matched against the whole value, ignoring case. Repeat the parameter for several; every one must hold", "maxItems": 20, "type": "array", "items": { "type": "string", "maxLength": 600, "pattern": "^([a-z][a-z0-9_]{0,31})(=~|!~|!=|=)([\\s\\S]{0,500})$" } }, "sort": { "default": "recent", "description": "`recent` lists the newest traces; `slowest` adds the range's traces above its 95th percentile and lists the slowest first; `errors` adds the range's failed traces and lists them first", "type": "string", "enum": ["recent", "slowest", "errors"] } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/traces",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "range", "in": "query" }, { "name": "filter", "in": "query" }, { "name": "sort", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readServiceDependencies", {
            name: "readServiceDependencies",
            description: `Returns the calls observed in the range's traces between the service and other services, databases and hosts, with their rate, failure share and 95th-percentile duration. Without observed calls it falls back to the compose file: depends_on entries and environment values that name another service as a host. \`serviceName\` is a compose service.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "range": { "default": "1h", "description": "How far back to look; the answer has 30 to 96 points across it", "type": "string", "enum": ["15m", "1h", "6h", "24h", "7d"] } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/dependencies",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "range", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readTrace", {
            name: "readTrace",
            description: `Returns the spans the workspace's apps sent in a trace, in tree order, with each span's service, timing, status, first exception and attributes. Spans from outside the workspace are left out. Answers 404 when no span of the trace belongs to the workspace, it was sampled out, or it is older than 7 days.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "traceId": { "type": "string", "description": "Trace id, up to 32 hex characters" }, "around": { "description": "Unix milliseconds near the trace, such as a log line's time, which narrows the lookup", "type": "number", "exclusiveMinimum": 0, "maximum": 9007199254740991 } }, "required": ["workspaceSlug", "traceId"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/traces/{traceId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "traceId", "in": "path" }, { "name": "around", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readServiceLogSettings", {
            name: "readServiceLogSettings",
            description: `Returns the settings that decide what the service's log holds, read from the running engine (PostgreSQL's log_* settings, MySQL's error log and deadlock settings, Redis's slowlog and memory policy) or, for the service the app's address routes to, from the ingress. Also returns what they mean for each category of the log, as the service's \`logFormat\` sorts it, and, for Redis, lines built from its memory and error counters, which Redis never logs. \`serviceName\` is a compose service.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/logs/settings",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["streamEngineStats", {
            name: "streamEngineStats",
            description: `Reads the engine behind a compose service (Postgres, MySQL, MariaDB, ClickHouse, MongoDB, Redis, Valkey or KeyDB) through its own protocol: throughput, latency, connections, cache hit ratio and memory, with the settings and opt-ins that shape them. Returns one frame of cumulative counters with every per-second value null. Sending \`Accept: text/event-stream\` instead follows it live, a frame every five seconds with rates over the interval, which never completes on its own.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/engine",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["streamEngineStatements", {
            name: "streamEngineStatements",
            description: `Returns the statements with the most time, the most calls and the slowest means, with their normalized text: pg_stat_statements on Postgres, performance_schema digests on MySQL and MariaDB, system.query_log over \`range\` on ClickHouse, per-collection totals on MongoDB. Statement text can carry data, so this needs the developer role. A one-shot read gives cumulative values; sending \`Accept: text/event-stream\` instead follows it live, a frame every fifteen seconds with calls and time over the interval.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "range": { "default": "1h", "description": "How far back to look; the answer has 30 to 96 points across it", "type": "string", "enum": ["15m", "1h", "6h", "24h", "7d"] } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/engine/statements",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "range", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["streamEngineSessions", {
            name: "streamEngineSessions",
            description: `Returns connections grouped by client, each mapped to the compose service it comes from where its address is a pod of the app, and the sessions running or holding a transaction for five seconds or more, waiting on a lock or blocking another, with their query text. Needs the developer role. Sending \`Accept: text/event-stream\` instead follows it live, a frame every five seconds.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/engine/sessions",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["endEngineSession", {
            name: "endEngineSession",
            description: `Cancels the statement a session is running (\`mode=cancel\`) or ends its connection (\`mode=terminate\`, the default): pg_cancel_backend or pg_terminate_backend, KILL QUERY or KILL, killOp on MongoDB, KILL QUERY on ClickHouse. \`sessionId\` comes from streamEngineSessions.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "sessionId": { "type": "string", "maxLength": 100 }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "mode": { "default": "terminate", "type": "string", "enum": ["cancel", "terminate"] } }, "required": ["workspaceSlug", "appSlug", "serviceName", "sessionId"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/engine/sessions/{sessionId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "sessionId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "mode", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readEngineStorage", {
            name: "readEngineStorage",
            description: `Returns each database's size, the largest 100 tables or collections with rows, table and index bytes, dead tuples and vacuum state on Postgres and reclaimable space elsewhere, and the indexes nothing has used since the counters began. Names the schema, so it needs the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/engine/storage",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readEngineKeyspace", {
            name: "readEngineKeyspace",
            description: `Samples up to 2,000 keys of database 0 within two seconds, without touching their LRU or LFU clocks where the server allows it, and groups them by the text before the first colon: share of sampled memory, keys, TTLs and the largest keys. Key names can carry data, so this needs the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/engine/keyspace",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readEngineSlowLog", {
            name: "readEngineSlowLog",
            description: `Returns statements slower than the engine's own threshold across \`range\`, newest first: Postgres \`duration:\` log lines, MongoDB slow operation log lines, ClickHouse system.query_log, the performance_schema statement history on MySQL and MariaDB, and SLOWLOG (COMMANDLOG on Valkey) on a cache. The last two keep only recent entries. Needs the developer role, because statements and command arguments carry data.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "range": { "default": "1h", "description": "How far back to look; the answer has 30 to 96 points across it", "type": "string", "enum": ["15m", "1h", "6h", "24h", "7d"] } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/engine/slowlog",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "range", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["explainEngineStatement", {
            name: "explainEngineStatement",
            description: `Plans a statement from streamEngineStatements without running it: EXPLAIN (GENERIC_PLAN) in a read-only transaction on Postgres 16 and later, EXPLAIN FORMAT=JSON on the digest's sample text on MySQL. Flags a sequential scan with a filter on a table of 10,000 rows or more and suggests an index built from the plan's columns.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "statement": { "type": "string", "minLength": 1, "maxLength": 200, "description": "An EngineStatement id" } }, "required": ["statement"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/engine/plan",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["enableEngineInsights", {
            name: "enableEngineInsights",
            description: `Turns on what streamEngineStats lists as off. Postgres: adds pg_stat_statements to shared_preload_libraries and restarts the service, then creates the extension in the \`postgres\` database on a second call, and logs statements slower than 250 ms with lock waits, through ALTER SYSTEM. MySQL and MariaDB: the statement history consumer and deadlock printing at runtime, and on MariaDB user statistics. Never resets any counter.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/engine/insights",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readServiceJobs", {
            name: "readServiceJobs",
            description: `Finds the job library the service uses and reads it: BullMQ, Sidekiq and Celery state in a Redis service of the same app, RabbitMQ queues, and Sidekiq and Celery job lines in the service's own logs. Returns finished and failed runs per step, each job type with its failure share, run-time p95 and newest outcomes, repeat and cron schedules, and each queue with its waiting jobs, rates, oldest job, consumers and dead letters. \`searched\` says where Monitor looked and what it found; nothing is invented when nothing is found. Works on a worker, a Redis or a RabbitMQ service. Failure texts need readServiceJobDetails.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "range": { "default": "1h", "description": "How far back to look; the answer has 30 to 96 points across it", "type": "string", "enum": ["15m", "1h", "6h", "24h", "7d"] } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/jobs",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "range", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readServiceJobDetails", {
            name: "readServiceJobDetails",
            description: `Returns the newest job runs with their state, attempt, run time and error text, the jobs that schedules added within the range, the newest failure of each job type, and up to three failed or dead jobs per queue. Requires the developer role, because error texts can carry job data.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "range": { "default": "1h", "description": "How far back to look; the answer has 30 to 96 points across it", "type": "string", "enum": ["15m", "1h", "6h", "24h", "7d"] } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/jobs/details",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "range", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["retryServiceJobs", {
            name: "retryServiceJobs",
            description: `Moves one failed job, or every failed job of a BullMQ queue, back to the queue's waiting list through the bullmq library, so the app's workers run it again. BullMQ 5 or later only; Sidekiq, Celery and RabbitMQ have no retry here. Requires the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "queue": { "type": "string", "minLength": 1, "maxLength": 200, "description": "BullMQ queue name" }, "id": { "description": "One failed job to retry; every failed job of the queue when absent", "type": "string", "minLength": 1, "maxLength": 200 } }, "required": ["queue"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/jobs/retry",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readServiceMail", {
            name: "readServiceMail",
            description: `Reads a Postfix service's delivery log and queue: outbound attempts by outcome per step, time to delivery, inbound rejections and authentication failures, outcomes by recipient domain, bounce reasons with addresses masked, the queue's size by state and the retry settings. Postfix must log to standard output (\`maillog_file = /dev/stdout\`). Stalwart is read from its own Prometheus exporter and JMAP API once its admin turns the exporter on and the app holds an API key as the variable STALWART_API_KEY (and the exporter's login, if it has one, as STALWART_METRICS_AUTH, written user:secret); Mailpit and MailHog report what they caught. Nothing is invented for a server Monitor cannot read.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "range": { "default": "1h", "description": "How far back to look; the answer has 30 to 96 points across it", "type": "string", "enum": ["15m", "1h", "6h", "24h", "7d"] } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/mail",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "range", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["readServiceMailQueue", {
            name: "readServiceMailQueue",
            description: `Lists up to 100 messages in a Postfix queue, or in Stalwart's through its API, with their sender, recipients, the remote server's last reply, when the server tries again and how many attempts it has made. Requires the developer role, because it shows addresses.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/mail/queue",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["flushServiceMailQueue", {
            name: "flushServiceMailQueue",
            description: `Asks Postfix to attempt delivery now, for one queued message (\`postqueue -i\`) or the whole queue (\`postqueue -f\`), instead of waiting for its retry time. Requires the developer role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "id": { "description": "One queued message to retry now; the whole queue when absent", "type": "string", "pattern": "^[0-9A-Za-z]{5,20}$" } }, "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/mail/queue/flush",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["checkMailDomains", {
            name: "checkMailDomains",
            description: `Finds the domains the service sends from (Postfix's log and myorigin, or Stalwart's own domain list) and checks each in public DNS: SPF evaluated against the address the mail leaves from, DKIM keys for the selectors seen signing, DMARC policy and MX. Also reverse DNS of that address, the certificate offered after STARTTLS, and the address on Spamhaus, Barracuda, SpamCop and UCEPROTECT, and for Stalwart the DMARC aggregate reports it received. The address belongs to the node and is shared by every app on it. Runs the checks on every call.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "serviceName": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "domain": { "description": "Extra sending domains to check; repeat for several", "maxItems": 5, "type": "array", "items": { "type": "string", "maxLength": 253, "pattern": "^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,63}$" } }, "selector": { "description": "DKIM selectors to look up on every domain; repeat for several", "maxItems": 5, "type": "array", "items": { "type": "string", "pattern": "^[a-z0-9._-]{1,63}$" } } }, "required": ["workspaceSlug", "appSlug", "serviceName"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/services/{serviceName}/mail/domains",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "serviceName", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "domain", "in": "query" }, { "name": "selector", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listAlerts", {
            name: "listAlerts",
            description: `Returns the app's alert rules with their state, the services they are firing on and when each last fired. Rules live in the app's own alerting tenant, evaluated once a minute. A production app gets two default rules the first time its alerts are read: down for 2 minutes, and more than 3 restarts within 15 minutes, both emailing members. With \`service\`, only rules that watch that compose service, and state for it alone.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "service": { "description": "Only rules that watch this compose service, with state and history for it alone", "type": "string", "pattern": "^[a-z0-9][a-z0-9-]{0,29}$" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/alerts",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }, { "name": "service", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createAlert", {
            name: "createAlert",
            description: `p95 and errors exist only for the service the app's address routes to. A rule that fires emails members who keep incident emails on (when \`email\`) and posts to its channels. Answers 400 \`bad_rule\` when the rule does not fit the metric.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "service": { "default": null, "description": "A compose service of the app; null watches every service", "anyOf": [{ "type": "string", "pattern": "^[a-z0-9][a-z0-9-]{0,29}$" }, { "type": "null" }] }, "metric": { "type": "string", "enum": ["p95", "errors", "cpu", "memory", "restarts", "down"], "description": "p95: response time of the service the app's address routes to, in ms. errors: share of its requests answered 5xx, in percent. cpu and memory: use against the container's limit, in percent. restarts: container restarts within the window. down: the app's address stops answering, or no replica of the service is ready" }, "comparison": { "default": null, "anyOf": [{ "type": "string", "enum": [">", "<"] }, { "type": "null" }], "description": "`>` fires above the threshold, `<` below it; null for down" }, "threshold": { "default": null, "anyOf": [{ "type": "number", "minimum": 0, "maximum": 1000000 }, { "type": "null" }], "description": "ms for p95, percent for errors, cpu and memory, a count for restarts; null for down" }, "window": { "default": null, "anyOf": [{ "type": "string", "enum": ["2m", "5m", "10m", "15m", "30m", "1h"] }, { "type": "null" }], "description": "How far back p95, errors, cpu and restarts look; null takes the metric's default (15m for restarts, 5m otherwise)" }, "for": { "type": "string", "enum": ["1m", "2m", "5m", "10m", "15m", "30m"], "default": "5m", "description": "How long the condition must hold before the alert fires" }, "email": { "default": true, "type": "boolean", "description": "Email the workspace's members who keep incident emails on" }, "channels": { "default": [], "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[0-9a-f]{6}$" }, "description": "Notification channels of the app to post to, from listChannels" }, "enabled": { "default": true, "type": "boolean", "description": "Off keeps the rule but silences it, so it notifies nobody" } }, "required": ["metric"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/alerts",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deleteAlert", {
            name: "deleteAlert",
            description: `Past incidents stay in the history.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "alertId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "alertId"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/alerts/{alertId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "alertId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateAlert", {
            name: "updateAlert",
            description: `Changes the threshold, durations, notifications or the on/off switch. Turning a rule off silences it, so it stops notifying.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "alertId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "comparison": { "anyOf": [{ "type": "string", "enum": [">", "<"] }, { "type": "null" }], "description": "`>` fires above the threshold, `<` below it; null for down" }, "threshold": { "anyOf": [{ "type": "number", "minimum": 0, "maximum": 1000000 }, { "type": "null" }], "description": "ms for p95, percent for errors, cpu and memory, a count for restarts; null for down" }, "window": { "anyOf": [{ "type": "string", "enum": ["2m", "5m", "10m", "15m", "30m", "1h"] }, { "type": "null" }], "description": "How far back p95, errors, cpu and restarts look; null takes the metric's default (15m for restarts, 5m otherwise)" }, "for": { "type": "string", "enum": ["1m", "2m", "5m", "10m", "15m", "30m"], "description": "How long the condition must hold before the alert fires" }, "email": { "type": "boolean", "description": "Email the workspace's members who keep incident emails on" }, "channels": { "maxItems": 20, "type": "array", "items": { "type": "string", "pattern": "^[0-9a-f]{6}$" }, "description": "Notification channels of the app to post to, from listChannels" }, "enabled": { "type": "boolean", "description": "Off keeps the rule but silences it, so it notifies nobody" } }, "description": "The metric and the service stay as created; delete the rule and create another to change them" } }, "required": ["workspaceSlug", "appSlug", "alertId"] },
            method: "patch",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/alerts/{alertId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "alertId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["listChannels", {
            name: "listChannels",
            description: `Slack, webhook and PagerDuty destinations the app's alert rules can post to. Their URLs and keys are never returned.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/channels",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["createChannel", {
            name: "createChannel",
            description: `Slack and webhook channels take \`url\`, PagerDuty takes \`routingKey\`. Needs the admin role.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "kind": { "type": "string", "enum": ["slack", "webhook", "pagerduty"] }, "name": { "type": "string", "minLength": 1, "maxLength": 60, "pattern": "^[^\\n]*$" }, "url": { "type": "string", "maxLength": 2000, "format": "uri", "description": "Slack: the incoming-webhook URL (https://hooks.slack.com/services/…). Webhook: an https URL on port 443, which receives Alertmanager's webhook payload" }, "routingKey": { "type": "string", "minLength": 1, "maxLength": 64, "description": "PagerDuty: the Events API v2 integration key" } }, "required": ["kind", "name"], "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/channels",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["deleteChannel", {
            name: "deleteChannel",
            description: `Also removes it from every alert rule of the app that posts to it.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "channelId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "channelId"] },
            method: "delete",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/channels/{channelId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "channelId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["updateChannel", {
            name: "updateChannel",
            description: `Change a notification channel`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "channelId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" }, "requestBody": { "type": "object", "properties": { "name": { "type": "string", "minLength": 1, "maxLength": 60, "pattern": "^[^\\n]*$" }, "url": { "type": "string", "maxLength": 2000, "format": "uri", "description": "Slack: the incoming-webhook URL (https://hooks.slack.com/services/…). Webhook: an https URL on port 443, which receives Alertmanager's webhook payload" }, "routingKey": { "type": "string", "minLength": 1, "maxLength": 64, "description": "PagerDuty: the Events API v2 integration key" }, "enabled": { "type": "boolean" } }, "description": "The JSON request body." } }, "required": ["workspaceSlug", "appSlug", "channelId"] },
            method: "patch",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/channels/{channelId}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "channelId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: "application/json",
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["testChannel", {
            name: "testChannel",
            description: `Hands a test alert to the app's Alertmanager, which posts it to the channel within a minute and a resolve five minutes later. On PagerDuty this opens an incident, which pages whoever is on call.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "channelId": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug", "channelId"] },
            method: "post",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/channels/{channelId}/test",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "channelId", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getStatusPage", {
            name: "getStatusPage",
            description: `Returns the address of the app's public status page and what it shows: one component per compose service with its state, its uptime and 60 daily bars, and the incidents of the last 14 days. Availability is measured once a minute from replica readiness and, for the service the app's address routes to, the uptime check. Every app has the page, and anyone with the address can read it.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] }, "region": { "type": "string" } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/workspaces/{workspaceSlug}/apps/{appSlug}/status-page",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }, { "name": "region", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [{ "cloady": [] }],
            tags: [],
            deprecated: false
        }],
    ["getPublicStatus", {
            name: "getPublicStatus",
            description: `The data behind https://cloady.com/status/{workspaceSlug}/{appSlug}. Public: no token needed. \`env\` reads a preview or development app; production by default. Answers 404 when there is no such app.`,
            inputSchema: { "type": "object", "properties": { "workspaceSlug": { "type": "string" }, "appSlug": { "type": "string" }, "env": { "type": "string", "enum": ["production", "preview", "development"] } }, "required": ["workspaceSlug", "appSlug"] },
            method: "get",
            pathTemplate: "/api/status/{workspaceSlug}/{appSlug}",
            executionParameters: [{ "name": "workspaceSlug", "in": "path" }, { "name": "appSlug", "in": "path" }, { "name": "env", "in": "query" }],
            requestBodyContentType: undefined,
            securityRequirements: [],
            tags: [],
            deprecated: false
        }],
]);
/**
 * Security schemes from the OpenAPI spec
 */
const securitySchemes = {
    "cloady": {
        "type": "http",
        "scheme": "bearer",
        "description": "Personal API token (cldy_…)"
    }
};
server.setRequestHandler(ListToolsRequestSchema, async () => {
    const toolsForClient = Array.from(toolDefinitionMap.values()).map(def => ({
        name: def.name,
        title: def.name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase()),
        description: def.description,
        inputSchema: def.inputSchema,
        annotations: {
            readOnlyHint: ['GET', 'HEAD', 'OPTIONS'].includes(def.method.toUpperCase()),
            // Conservatively flag all mutations as potentially destructive.
            destructiveHint: !['GET', 'HEAD', 'OPTIONS'].includes(def.method.toUpperCase()),
            openWorldHint: true
        }
    }));
    return { tools: toolsForClient };
});
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name: toolName, arguments: toolArgs } = request.params;
    const toolDefinition = toolDefinitionMap.get(toolName);
    if (!toolDefinition) {
        console.error(`Error: Unknown tool requested: ${toolName}`);
        return { content: [{ type: "text", text: `Error: Unknown tool requested: ${toolName}` }] };
    }
    return await executeApiTool(toolName, toolDefinition, toolArgs ?? {}, securitySchemes);
});
/**
 * Acquires an OAuth2 token using client credentials flow
 *
 * @param schemeName Name of the security scheme
 * @param scheme OAuth2 security scheme
 * @returns Acquired token or null if unable to acquire
 */
async function acquireOAuth2Token(schemeName, scheme) {
    try {
        // Check if we have the necessary credentials (resolved per-scheme at runtime)
        const clientId = process.env[`OAUTH_CLIENT_ID_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
        const clientSecret = process.env[`OAUTH_CLIENT_SECRET_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
        const scopes = process.env[`OAUTH_SCOPES_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
        if (!clientId || !clientSecret) {
            console.error(`Missing client credentials for OAuth2 scheme '${schemeName}'`);
            return null;
        }
        // Initialize token cache if needed
        if (typeof global.__oauthTokenCache === 'undefined') {
            global.__oauthTokenCache = {};
        }
        // Check if we have a cached token
        const cacheKey = `${schemeName}_${clientId}`;
        const cachedToken = global.__oauthTokenCache[cacheKey];
        const now = Date.now();
        if (cachedToken && cachedToken.expiresAt > now) {
            console.error(`Using cached OAuth2 token for '${schemeName}' (expires in ${Math.floor((cachedToken.expiresAt - now) / 1000)} seconds)`);
            return cachedToken.token;
        }
        // Determine token URL based on flow type
        let tokenUrl = '';
        if (scheme.flows?.clientCredentials?.tokenUrl) {
            tokenUrl = scheme.flows.clientCredentials.tokenUrl;
            console.error(`Using client credentials flow for '${schemeName}'`);
        }
        else if (scheme.flows?.password?.tokenUrl) {
            tokenUrl = scheme.flows.password.tokenUrl;
            console.error(`Using password flow for '${schemeName}'`);
        }
        else {
            console.error(`No supported OAuth2 flow found for '${schemeName}'`);
            return null;
        }
        // Prepare the token request
        let formData = new URLSearchParams();
        formData.append('grant_type', 'client_credentials');
        // Add scopes if specified
        if (scopes) {
            formData.append('scope', scopes);
        }
        console.error(`Requesting OAuth2 token from ${tokenUrl}`);
        // Make the token request
        const response = await axios({
            method: 'POST',
            url: tokenUrl,
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`
            },
            data: formData.toString()
        });
        // Process the response
        if (response.data?.access_token) {
            const token = response.data.access_token;
            const expiresIn = response.data.expires_in || 3600; // Default to 1 hour
            // Cache the token
            global.__oauthTokenCache[cacheKey] = {
                token,
                expiresAt: now + (expiresIn * 1000) - 60000 // Expire 1 minute early
            };
            console.error(`Successfully acquired OAuth2 token for '${schemeName}' (expires in ${expiresIn} seconds)`);
            return token;
        }
        else {
            console.error(`Failed to acquire OAuth2 token for '${schemeName}': No access_token in response`);
            return null;
        }
    }
    catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Error acquiring OAuth2 token for '${schemeName}':`, errorMessage);
        return null;
    }
}
/**
 * Executes an API tool with the provided arguments
 *
 * @param toolName Name of the tool to execute
 * @param definition Tool definition
 * @param toolArgs Arguments provided by the user
 * @param allSecuritySchemes Security schemes from the OpenAPI spec
 * @returns Call tool result
 */
async function executeApiTool(toolName, definition, toolArgs, allSecuritySchemes) {
    try {
        // Validate arguments against the input schema
        let validatedArgs;
        try {
            const zodSchema = getZodSchemaFromJsonSchema(definition.inputSchema, toolName);
            const argsToParse = (typeof toolArgs === 'object' && toolArgs !== null) ? toolArgs : {};
            validatedArgs = zodSchema.parse(argsToParse);
        }
        catch (error) {
            if (error instanceof ZodError) {
                const validationErrorMessage = `Invalid arguments for tool '${toolName}': ${error.errors.map(e => `${e.path.join('.')} (${e.code}): ${e.message}`).join(', ')}`;
                return { content: [{ type: 'text', text: validationErrorMessage }] };
            }
            else {
                const errorMessage = error instanceof Error ? error.message : String(error);
                return { content: [{ type: 'text', text: `Internal error during validation setup: ${errorMessage}` }] };
            }
        }
        // Prepare URL, query parameters, headers, and request body
        let urlPath = definition.pathTemplate;
        const queryParams = {};
        const headers = { 'Accept': 'application/json' };
        let requestBodyData = undefined;
        // Apply parameters to the URL path, query, or headers
        definition.executionParameters.forEach((param) => {
            const value = validatedArgs[param.name];
            if (typeof value !== 'undefined' && value !== null) {
                if (param.in === 'path') {
                    urlPath = urlPath.replace(`{${param.name}}`, encodeURIComponent(String(value)));
                }
                else if (param.in === 'query') {
                    queryParams[param.name] = value;
                }
                else if (param.in === 'header') {
                    headers[param.name.toLowerCase()] = String(value);
                }
            }
        });
        // Ensure all path parameters are resolved
        if (urlPath.includes('{')) {
            throw new Error(`Failed to resolve path parameters: ${urlPath}`);
        }
        // Construct the full URL
        const requestUrl = API_BASE_URL ? `${API_BASE_URL}${urlPath}` : urlPath;
        // Handle request body if needed
        if (definition.requestBodyContentType && typeof validatedArgs['requestBody'] !== 'undefined') {
            requestBodyData = validatedArgs['requestBody'];
            headers['content-type'] = definition.requestBodyContentType;
        }
        // Apply security requirements if available
        // Security requirements use OR between array items and AND within each object
        const appliedSecurity = definition.securityRequirements?.find(req => {
            // Try each security requirement (combined with OR)
            return Object.entries(req).every(([schemeName, scopesArray]) => {
                const scheme = allSecuritySchemes[schemeName];
                if (!scheme)
                    return false;
                // API Key security (header, query, cookie)
                if (scheme.type === 'apiKey') {
                    return !!process.env[`API_KEY_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                }
                // HTTP security (basic, bearer)
                if (scheme.type === 'http') {
                    if (scheme.scheme?.toLowerCase() === 'bearer') {
                        return !!process.env[`BEARER_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                    }
                    else if (scheme.scheme?.toLowerCase() === 'basic') {
                        // Username is sufficient; an empty password is valid per RFC 7617 (issue #66)
                        return process.env[`BASIC_USERNAME_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`] != null;
                    }
                }
                // OAuth2 security
                if (scheme.type === 'oauth2') {
                    // Check for pre-existing token
                    if (process.env[`OAUTH_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`]) {
                        return true;
                    }
                    // Check for client credentials for auto-acquisition
                    if (process.env[`OAUTH_CLIENT_ID_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`] &&
                        process.env[`OAUTH_CLIENT_SECRET_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`]) {
                        // Verify we have a supported flow
                        if (scheme.flows?.clientCredentials || scheme.flows?.password) {
                            return true;
                        }
                    }
                    return false;
                }
                // OpenID Connect
                if (scheme.type === 'openIdConnect') {
                    return !!process.env[`OPENID_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                }
                return false;
            });
        });
        // If we found matching security scheme(s), apply them
        if (appliedSecurity) {
            // Apply each security scheme from this requirement (combined with AND)
            for (const [schemeName, scopesArray] of Object.entries(appliedSecurity)) {
                const scheme = allSecuritySchemes[schemeName];
                // API Key security
                if (scheme?.type === 'apiKey') {
                    const apiKey = process.env[`API_KEY_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                    if (apiKey) {
                        if (scheme.in === 'header') {
                            headers[scheme.name.toLowerCase()] = apiKey;
                            console.error(`Applied API key '${schemeName}' in header '${scheme.name}'`);
                        }
                        else if (scheme.in === 'query') {
                            queryParams[scheme.name] = apiKey;
                            console.error(`Applied API key '${schemeName}' in query parameter '${scheme.name}'`);
                        }
                        else if (scheme.in === 'cookie') {
                            // Add the cookie, preserving other cookies if they exist
                            headers['cookie'] = `${scheme.name}=${apiKey}${headers['cookie'] ? `; ${headers['cookie']}` : ''}`;
                            console.error(`Applied API key '${schemeName}' in cookie '${scheme.name}'`);
                        }
                    }
                }
                // HTTP security (Bearer or Basic)
                else if (scheme?.type === 'http') {
                    if (scheme.scheme?.toLowerCase() === 'bearer') {
                        const token = process.env[`BEARER_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                        if (token) {
                            headers['authorization'] = `Bearer ${token}`;
                            console.error(`Applied Bearer token for '${schemeName}'`);
                        }
                    }
                    else if (scheme.scheme?.toLowerCase() === 'basic') {
                        const username = process.env[`BASIC_USERNAME_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                        const password = process.env[`BASIC_PASSWORD_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                        // Empty password is valid per RFC 7617 (issue #66); only username is required.
                        if (username != null) {
                            headers['authorization'] = `Basic ${Buffer.from(`${username}:${password ?? ''}`).toString('base64')}`;
                            console.error(`Applied Basic authentication for '${schemeName}'`);
                        }
                    }
                }
                // OAuth2 security
                else if (scheme?.type === 'oauth2') {
                    // First try to use a pre-provided token
                    let token = process.env[`OAUTH_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                    // If no token but we have client credentials, try to acquire a token
                    if (!token && (scheme.flows?.clientCredentials || scheme.flows?.password)) {
                        console.error(`Attempting to acquire OAuth token for '${schemeName}'`);
                        token = (await acquireOAuth2Token(schemeName, scheme)) ?? '';
                    }
                    // Apply token if available
                    if (token) {
                        headers['authorization'] = `Bearer ${token}`;
                        console.error(`Applied OAuth2 token for '${schemeName}'`);
                        // List the scopes that were requested, if any
                        const scopes = scopesArray;
                        if (scopes && scopes.length > 0) {
                            console.error(`Requested scopes: ${scopes.join(', ')}`);
                        }
                    }
                }
                // OpenID Connect
                else if (scheme?.type === 'openIdConnect') {
                    const token = process.env[`OPENID_TOKEN_${schemeName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`];
                    if (token) {
                        headers['authorization'] = `Bearer ${token}`;
                        console.error(`Applied OpenID Connect token for '${schemeName}'`);
                        // List the scopes that were requested, if any
                        const scopes = scopesArray;
                        if (scopes && scopes.length > 0) {
                            console.error(`Requested scopes: ${scopes.join(', ')}`);
                        }
                    }
                }
            }
        }
        // Log warning if security is required but not available
        else if (definition.securityRequirements?.length > 0) {
            // First generate a more readable representation of the security requirements
            const securityRequirementsString = definition.securityRequirements
                .map(req => {
                const parts = Object.entries(req)
                    .map(([name, scopesArray]) => {
                    const scopes = scopesArray;
                    if (scopes.length === 0)
                        return name;
                    return `${name} (scopes: ${scopes.join(', ')})`;
                })
                    .join(' AND ');
                return `[${parts}]`;
            })
                .join(' OR ');
            console.warn(`Tool '${toolName}' requires security: ${securityRequirementsString}, but no suitable credentials found.`);
        }
        // Prepare the axios request configuration
        const config = {
            method: definition.method.toUpperCase(),
            url: requestUrl,
            params: queryParams,
            headers: headers,
            // Serialize array query params as comma-separated values (issue #41)
            paramsSerializer: (params) => {
                const search = new URLSearchParams();
                for (const [key, value] of Object.entries(params)) {
                    if (value === undefined || value === null)
                        continue;
                    search.append(key, Array.isArray(value) ? value.join(',') : String(value));
                }
                return search.toString();
            },
            ...(requestBodyData !== undefined && { data: requestBodyData }),
        };
        // Log request info to stderr (doesn't affect MCP output)
        console.error(`Executing tool "${toolName}": ${config.method} ${config.url}`);
        // Execute the request
        const response = await axios(config);
        // Process and format the response
        let responseText = '';
        // Coerce header value to string before lowercasing (issue #65)
        const contentType = String(response.headers['content-type'] ?? '').toLowerCase();
        // Handle JSON responses
        if (contentType.includes('application/json') && typeof response.data === 'object' && response.data !== null) {
            try {
                responseText = JSON.stringify(response.data, null, 2);
            }
            catch (e) {
                responseText = "[Stringify Error]";
            }
        }
        // Handle string responses
        else if (typeof response.data === 'string') {
            responseText = response.data;
        }
        // Handle other response types
        else if (response.data !== undefined && response.data !== null) {
            responseText = String(response.data);
        }
        // Handle empty responses
        else {
            responseText = `(Status: ${response.status} - No body content)`;
        }
        // Return formatted response
        return {
            content: [
                {
                    type: "text",
                    text: `API Response (Status: ${response.status}):\n${responseText}`
                }
            ],
        };
    }
    catch (error) {
        // Handle errors during execution
        let errorMessage;
        // Format Axios errors specially
        if (axios.isAxiosError(error)) {
            errorMessage = formatApiError(error);
        }
        // Handle standard errors
        else if (error instanceof Error) {
            errorMessage = error.message;
        }
        // Handle unexpected error types
        else {
            errorMessage = 'Unexpected error: ' + String(error);
        }
        // Log error to stderr
        console.error(`Error during execution of tool '${toolName}':`, errorMessage);
        // Return error message to client
        return { content: [{ type: "text", text: errorMessage }] };
    }
}
/**
 * Main function to start the server
 */
async function main() {
    // Set up stdio transport
    try {
        const transport = new StdioServerTransport();
        await server.connect(transport);
        console.error(`${SERVER_NAME} MCP Server (v${SERVER_VERSION}) running on stdio${API_BASE_URL ? `, proxying API at ${API_BASE_URL}` : ''}`);
    }
    catch (error) {
        console.error("Error during server startup:", error);
        process.exit(1);
    }
}
/**
 * Cleanup function for graceful shutdown
 */
async function cleanup() {
    console.error("Shutting down MCP server...");
    process.exit(0);
}
// Register signal handlers
process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
// Start the server
main().catch((error) => {
    console.error("Fatal error in main execution:", error);
    process.exit(1);
});
/**
 * Formats API errors for better readability
 *
 * @param error Axios error
 * @returns Formatted error message
 */
function formatApiError(error) {
    let message = 'API request failed.';
    if (error.response) {
        message = `API Error: Status ${error.response.status} (${error.response.statusText || 'Status text not available'}). `;
        const responseData = error.response.data;
        const MAX_LEN = 200;
        if (typeof responseData === 'string') {
            message += `Response: ${responseData.substring(0, MAX_LEN)}${responseData.length > MAX_LEN ? '...' : ''}`;
        }
        else if (responseData) {
            try {
                const jsonString = JSON.stringify(responseData);
                message += `Response: ${jsonString.substring(0, MAX_LEN)}${jsonString.length > MAX_LEN ? '...' : ''}`;
            }
            catch {
                message += 'Response: [Could not serialize data]';
            }
        }
        else {
            message += 'No response body received.';
        }
    }
    else if (error.request) {
        message = 'API Network Error: No response received from server.';
        if (error.code)
            message += ` (Code: ${error.code})`;
    }
    else {
        message += `API Request Setup Error: ${error.message}`;
    }
    return message;
}
/**
 * Converts a JSON Schema to a Zod schema for runtime validation
 *
 * @param jsonSchema JSON Schema
 * @param toolName Tool name for error reporting
 * @returns Zod schema
 */
function getZodSchemaFromJsonSchema(jsonSchema, toolName) {
    if (typeof jsonSchema !== 'object' || jsonSchema === null) {
        return z.object({}).passthrough();
    }
    try {
        const zodSchemaString = jsonSchemaToZod(jsonSchema);
        const zodSchema = eval(zodSchemaString);
        if (typeof zodSchema?.parse !== 'function') {
            throw new Error('Eval did not produce a valid Zod schema.');
        }
        return zodSchema;
    }
    catch (err) {
        console.error(`Failed to generate/evaluate Zod schema for '${toolName}':`, err);
        return z.object({}).passthrough();
    }
}
