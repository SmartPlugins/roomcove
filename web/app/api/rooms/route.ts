import { ipLimitRefusal } from "@/lib/ip-limit";
import { readRoomRequest } from "@/lib/room-request";
import { getStore } from "@/lib/storage";

export async function POST(request: Request) {
  const refusal = await ipLimitRefusal(request, "rooms");
  if (refusal) return refusal;

  const form = await readRoomRequest(request, { photoRequired: true });
  if (form instanceof Response) return form;

  const room = await getStore().create(form.answers, form.photo!);
  return Response.json({ id: room.id }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
