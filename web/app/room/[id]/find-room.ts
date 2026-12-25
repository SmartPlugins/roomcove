import { notFound } from "next/navigation";
import { getStore } from "@/lib/storage";

export async function findRoom(params: Promise<{ id: string }>) {
  const { id } = await params;
  return (await getStore().get(id)) ?? notFound();
}
