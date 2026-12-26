// Emailing a visitor their redesign. The app checks the form and builds the
// payload; an n8n webhook sends the email. The contract is in docs/tech/n8n-image-automation.md.

import { applyChoice, OPTION_NAMES, type Design } from "./design.ts";
import { formatCents, toCents } from "./money.ts";
import { totalCents } from "./plan.ts";
import { secureWebhookUrl } from "./ai/n8n.ts";
import { isRecord, type FieldErrors, type Room } from "./room.ts";
import type { PlannedOption } from "./plan.ts";

export const NAME_LIMIT = 80;
const EMAIL_LIMIT = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type EmailSettings = { url: string; secret: string | null };
export type EmailRequest = { name: string; email: string; includeBrief: boolean };

/** Reads the email webhook address. Null when it is not set, which switches the feature off. */
export function emailSettings(env: Record<string, string | undefined>): EmailSettings | null {
  const url = secureWebhookUrl(env.N8N_EMAIL_WEBHOOK_URL);
  if (!url) return null;
  return { url, secret: env.N8N_WEBHOOK_SECRET?.trim() || null };
}

/** Checks what the visitor typed. Returns the trimmed values, or the message for each field. */
export function checkEmailRequest(input: unknown): { ok: true; value: EmailRequest } | { ok: false; errors: FieldErrors } {
  const data = isRecord(input) ? input : {};
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const errors: FieldErrors = {};

  if (!name) errors.name = "Add your name.";
  else if (name.length > NAME_LIMIT) errors.name = `Keep your name to ${NAME_LIMIT} characters.`;

  if (!email) errors.email = "Add the email address to send to.";
  else if (email.length > EMAIL_LIMIT || !EMAIL_PATTERN.test(email)) errors.email = "Check this email address.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, email, includeBrief: data.includeBrief === true } };
}

/** The payload for the workflow: the visitor's details, both pictures, the chosen option, and the brief only when asked for. */
export function emailPayload(room: Room, request: EmailRequest, pictures: { before: Uint8Array; after: Uint8Array }) {
  const design: Design | undefined = room.design;
  const chosen = design?.redesign && applyChoice(design.options, design.redesign);

  return {
    to: { name: request.name, email: request.email },
    subject: "Your RoomCove room design",
    images: [picture("before.jpg", pictures.before), picture("after.jpg", pictures.after)],
    option: chosen ? emailOption(chosen.option, design) : null,
    brief: request.includeBrief ? (design?.brief ?? null) : null,
  };
}

/** The chosen option as the email shows it: its name, summary, each change with its price, and the total. */
function emailOption(option: PlannedOption, design: Design | undefined) {
  const names = Object.fromEntries((design?.brief?.room?.items ?? []).map((item) => [item.id, item.name]));
  const items = option.items.map(({ title, reason, cost_usd }) => ({ title, reason, price: formatCents(toCents(cost_usd)) }));
  const moves = option.moves.map(({ item_id, to, reason }) => ({ title: `Move the ${names[item_id] ?? "item"} ${to}`, reason, price: "Free" }));
  return { name: OPTION_NAMES[option.id], summary: option.summary, changes: [...items, ...moves], total: formatCents(totalCents(option.items)) };
}

function picture(name: string, bytes: Uint8Array) {
  return { name, type: imageType(bytes), base64: Buffer.from(bytes).toString("base64") };
}

/** Works out the picture type from its first bytes. */
function imageType(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const text = Buffer.from(bytes.subarray(0, 12)).toString("latin1");
  if (text.startsWith("RIFF") && text.slice(8, 12) === "WEBP") return "image/webp";
  return "application/octet-stream";
}
