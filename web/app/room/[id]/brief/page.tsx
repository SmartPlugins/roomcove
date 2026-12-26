import Link from "next/link";
import { BriefForm } from "@/components/BriefForm";
import { RoomPage, SAMPLE_RESULT } from "@/components/RoomPage";
import styles from "@/components/room.module.css";
import design from "@/components/design.module.css";
import { formatCents, toCents } from "@/lib/money";
import type { RoomBrief } from "@/lib/ai/types";
import { findDesign } from "../find-design";

export default async function BriefPage({ params }: PageProps<"/room/[id]/brief">) {
  const { id, design: { brief, sample, options } } = await findDesign(params);

  return (
    <RoomPage wide step={2} title="Is this right?" intro="This is what we understood from your photo and your answers. Correct anything we got wrong. Next, you'll pick one of three options, each within your budget." sample={sample && SAMPLE_RESULT}>
      <div className={styles.saved}>
        <section className={design.summary} aria-label="Your room brief in short">
          <p>{summarise(brief)}</p>
          {brief.assumptions.length > 0 && (
            <>
              <h2>What we assumed</h2>
              <ul>
                {brief.assumptions.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </>
          )}
          <p className={styles.hint}>
            Your budget and wall sizes come from the form.{" "}
            <Link href={`/room/${id}/edit`} prefetch={false}>
              Change them there
            </Link>
          </p>
        </section>
        <BriefForm id={id} brief={brief} hasOptions={Boolean(options)} />
      </div>
    </RoomPage>
  );
}

/** For example: "Living room, grey sofa stays, warm mood, match my room, $500". */
function summarise({ room, goals, budget_usd }: RoomBrief) {
  const staying = room.items.filter(({ must_stay }) => must_stay).map(({ name }) => `${name} stays`);
  const text = [room.type === "other" ? "room" : room.type, ...staying, goals.mood && `${goals.mood} mood`, goals.style, formatCents(toCents(budget_usd))].filter(Boolean).join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
