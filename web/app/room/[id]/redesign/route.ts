import { privateImage } from "@/lib/private-image";
import { getStore } from "@/lib/storage";

export async function GET(_request: Request, { params }: RouteContext<"/room/[id]/redesign">) {
  return privateImage(await getStore().getRedesign((await params).id));
}
