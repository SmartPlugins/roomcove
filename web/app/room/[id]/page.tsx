import Link from "next/link";
import { RoomPage } from "@/components/RoomPage";
import { StepButton } from "@/components/StepButton";
import styles from "@/components/room.module.css";
import { formatCents, toCents } from "@/lib/money";
import { label, type Answers } from "@/lib/room";
import { sampleMode } from "@/lib/server-context";
import { findRoom } from "./find-room";

export default async function SavedRoomPage({ params }: PageProps<"/room/[id]">) {
  const { id, answers, photo, updatedAt, design } = await findRoom(params);
  const sample = sampleMode();
  // Sample results are not carried over to real ones, or the other way round.
  const current = design?.sample === sample ? design : undefined;

  return (
    <RoomPage title="Your room is saved" intro="Keep this page's link to come back to it. Anyone with the link can see this room." sample={sample && "Sample mode: the next steps show made-up results, no AI used"}>
      <div className={styles.saved}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a private photo must not go through the image optimiser */}
        <img src={`/room/${id}/photo?v=${Date.parse(updatedAt)}`} width={photo.width} height={photo.height} alt="Your room" />
        <dl className={styles.answers}>
          {describe(answers).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.actions}>
          {current ? (
            <Link className="button big" href={`/room/${id}/${current.redesign ? "result" : current.options ? "options" : "brief"}`} prefetch={false}>
              {current.redesign ? "See my redesign" : current.options ? "See my options" : "See my room brief"}
            </Link>
          ) : (
            <StepButton url={`/api/rooms/${id}/brief`} next={`/room/${id}/brief`} working="Looking at your room…">
              Make my room brief
            </StepButton>
          )}
        </div>
        <p className={styles.links}>
          <Link className={styles.secondary} href={`/room/${id}/edit`} prefetch={false}>
            Edit my answers
          </Link>
        </p>
      </div>
    </RoomPage>
  );
}

function describe(answers: Answers): [string, string][] {
  const { budgetUsd, roomType, style, mood, ideas, mustStay, units, walls, ceilingHeight } = answers;
  const rows: [string, string | null][] = [
    ["Budget", formatCents(toCents(budgetUsd))],
    ["Room type", roomType && label(roomType)],
    ["Style", label(style)],
    ["Mood", mood && label(mood)],
    ["What to change", ideas],
    ["What must stay", mustStay.join("\n")],
    ["Walls", walls.flatMap(({ name, length }) => (length ? `${name}: ${length} ${units}` : [])).join("\n")],
    ["Ceiling height", ceilingHeight ? `${ceilingHeight} ${units}` : null],
  ];
  return rows.filter((row): row is [string, string] => Boolean(row[1]));
}
