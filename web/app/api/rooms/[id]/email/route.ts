import { checkEmailRequest, emailPayload, emailSettings } from "@/lib/email";
import { applyChoice } from "@/lib/design";
import { ipLimitRefusal } from "@/lib/ip-limit";
import { failure } from "@/lib/room-request";
import { getStore } from "@/lib/storage";

export const maxDuration = 60;

export async function POST(request: Request, { params }: RouteContext<"/api/rooms/[id]/email">) {
  const refusal = await ipLimitRefusal(request, "text");
  if (refusal) return refusal;

  const { id } = await params;
  const store = getStore();
  const room = await store.get(id);
  if (!room) return failure(404, { form: "We couldn't find this room." });

  const settings = emailSettings(process.env);
  if (!settings) return failure(503, { form: "Sending email isn't switched on yet." });

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return failure(400, { form: "We couldn't read the form. Try again." });
  }
  const checked = checkEmailRequest(input);
  if (!checked.ok) return failure(422, checked.errors);

  const design = room.design;
  if (design?.sample) return failure(409, { form: "Sample results can't be emailed." });
  if (!design?.redesign || !applyChoice(design.options, design.redesign)) {
    return failure(409, { form: "Make a redesign before you ask for it by email." });
  }

  const before = await store.getPhoto(id);
  const after = await store.getRedesign(id);
  if (!before || !after) return failure(409, { form: "We couldn't find the images for this room." });

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (settings.secret) headers["X-Webhook-Secret"] = settings.secret;

  let reply: Response;
  try {
    reply = await fetch(settings.url, {
      method: "POST",
      headers,
      body: JSON.stringify(emailPayload(room, checked.value, { before, after })),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return failure(502, { form: "We couldn't send the email. Try again in a little while." });
  }
  if (!reply.ok) return failure(502, { form: "We couldn't send the email. Try again in a little while." });

  return Response.json({ ok: true });
}
