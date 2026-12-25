import { ipLimitRefusal } from "@/lib/ip-limit";
import { handleStep } from "@/lib/server-context";
import { makeOptions, readJsonBody } from "@/lib/steps";

export const maxDuration = 300;

export async function POST(request: Request, { params }: RouteContext<"/api/rooms/[id]/options">) {
  const refusal = await ipLimitRefusal(request, "text");
  if (refusal) return refusal;

  const input = await readJsonBody(request);
  return handleStep(params, (room, context) => makeOptions(room, input, context));
}
