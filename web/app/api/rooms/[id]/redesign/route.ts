import { ipLimitRefusal } from "@/lib/ip-limit";
import { handleStep } from "@/lib/server-context";
import { makeRedesign, readJsonBody } from "@/lib/steps";

export const maxDuration = 300;

export async function POST(request: Request, { params }: RouteContext<"/api/rooms/[id]/redesign">) {
  const refusal = await ipLimitRefusal(request, "image");
  if (refusal) return refusal;

  const input = await readJsonBody(request);
  return handleStep(params, (room, context) => makeRedesign(room, input, context));
}
