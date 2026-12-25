import { privateImage } from "@/lib/private-image";
import { getStore } from "@/lib/storage";

export async function GET(_request: Request, { params }: RouteContext<"/room/[id]/photo">) {
  return privateImage(await getStore().getPhoto((await params).id));
}
