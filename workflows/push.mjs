// Pushes every workflows/<name>/workflow.json to n8n through its public API.
// Matches by name: updates an existing workflow, or creates a new one.
// It never activates a workflow.
//
// Usage: node workflows/push.mjs [--dry-run]

import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dryRun = process.argv.includes("--dry-run");

/** Reads workflows/.env.local without adding a dependency. Real environment variables win. */
async function loadLocalEnv() {
  let text;
  try {
    text = await readFile(path.join(here, ".env.local"), "utf8");
  } catch {
    return;
  }
  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2];
  }
}

async function workflowFiles() {
  const entries = await readdir(here, { withFileTypes: true });
  const found = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const file = path.join(here, entry.name, "workflow.json");
    try {
      await stat(file);
      found.push({ folder: entry.name, file });
    } catch {
      // A folder without workflow.json is skipped.
    }
  }
  return found;
}

/** Only the fields n8n's public API accepts when creating or updating. */
function payloadOf(workflow) {
  return { name: workflow.name, nodes: workflow.nodes, connections: workflow.connections, settings: workflow.settings ?? {} };
}

async function api(base, key, method, endpoint, body) {
  const response = await fetch(`${base}/api/v1${endpoint}`, {
    method,
    headers: { "X-N8N-API-KEY": key, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${endpoint} failed (${response.status}): ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}

async function existingByName(base, key) {
  const found = new Map();
  let cursor;
  do {
    const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
    const page = await api(base, key, "GET", `/workflows${query}`);
    for (const workflow of page.data ?? []) found.set(workflow.name, workflow.id);
    cursor = page.nextCursor ?? null;
  } while (cursor);
  return found;
}

async function main() {
  await loadLocalEnv();
  const files = await workflowFiles();
  if (files.length === 0) {
    console.log("No workflow.json files found under workflows/.");
    return;
  }

  const base = process.env.N8N_BASE_URL?.replace(/\/+$/, "");
  const key = process.env.N8N_API_KEY;
  if (!dryRun && (!base || !key)) {
    throw new Error("Set N8N_BASE_URL and N8N_API_KEY in workflows/.env.local (see workflows/README.md).");
  }

  const existing = dryRun ? new Map() : await existingByName(base, key);

  for (const { folder, file } of files) {
    const workflow = JSON.parse(await readFile(file, "utf8"));
    const payload = payloadOf(workflow);
    if (!payload.name) throw new Error(`${folder}: workflow.json has no name.`);

    if (dryRun) {
      console.log(`[dry-run] ${folder}: would push "${payload.name}" (${payload.nodes.length} nodes)`);
      continue;
    }

    const id = existing.get(payload.name);
    if (id) {
      await api(base, key, "PUT", `/workflows/${id}`, payload);
      console.log(`Updated "${payload.name}" (${folder}). Still inactive: switch it on in n8n when ready.`);
    } else {
      const created = await api(base, key, "POST", "/workflows", payload);
      console.log(`Created "${payload.name}" as ${created.id} (${folder}). Still inactive: switch it on in n8n when ready.`);
    }
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
