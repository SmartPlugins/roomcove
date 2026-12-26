import Link from "next/link";
import { redirect } from "next/navigation";
import { OptionPicker } from "@/components/OptionPicker";
import { RoomPage, SAMPLE_RESULT } from "@/components/RoomPage";
import styles from "@/components/room.module.css";
import { findDesign } from "../find-design";

export default async function OptionsPage({ params }: PageProps<"/room/[id]/options">) {
  const { id, design } = await findDesign(params);
  const { brief, options, redesign, sample } = design;
  if (!options) redirect(`/room/${id}/brief`);

  return (
    <RoomPage wide step={3} title="Pick an option" intro="Every option stays within your budget. Untick anything you don't want. Then create your redesign." sample={sample && SAMPLE_RESULT}>
      <OptionPicker id={id} options={options} itemNames={Object.fromEntries(brief.room.items.map((item) => [item.id, item.name]))} previous={redesign && { optionId: redesign.optionId, kept: redesign.kept }} />
      <p className={styles.hint}>
        {sample
          ? "Sample mode is on, so the redesign will be a made-up picture with no AI used. It still takes a moment."
          : "Creating a redesign takes about a minute or two. It counts as one of today's redesigns."}
      </p>
      <p className={styles.links}>
        <Link className={styles.secondary} href={`/room/${id}/brief`} prefetch={false}>
          Back to my room brief
        </Link>
      </p>
    </RoomPage>
  );
}
