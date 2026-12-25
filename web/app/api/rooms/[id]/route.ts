import { failure, readRoomRequest } from "@/lib/room-request";
import { getStore } from "@/lib/storage";

export async function PUT(request: Request, { params }: RouteContext<"/api/rooms/[id]">) {
  const { id } = await params;
  const store = getStore();
  const missing = () => failure(404, { form: "We couldn't find this room." });
  if (!(await store.get(id))) return missing();

  const form = await readRoomRequest(request, { photoRequired: false });
  if (form instanceof Response) return form;

  const room = await store.update(id, form.answers, form.photo);
  return room ? Response.json({ id: room.id }, { headers: { "Cache-Control": "no-store" } }) : missing();
}
