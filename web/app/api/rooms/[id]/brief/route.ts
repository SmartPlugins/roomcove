import { ipLimitRefusal } from "@/lib/ip-limit";
import { handleStep } from "@/lib/server-context";
import { makeBrief } from "@/lib/steps";

export const maxDuration = 300;

export async function POST(request: Request, { params }: RouteContext<"/api/rooms/[id]/brief">) {
  const refusal = await ipLimitRefusal(request, "text");
  if (refusal) return refusal;

  return handleStep(params, makeBrief);
}
