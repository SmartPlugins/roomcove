import Link from "next/link";
import { redirect } from "next/navigation";
import { ExampleViewer } from "@/components/ExampleViewer";
import { Changes } from "@/components/Changes";
import { BrandIllustration } from "@/components/BrandIllustration";
import { EmailForm } from "@/components/EmailForm";
import { emailSettings } from "@/lib/email";
import { RoomPage, SAMPLE_RESULT } from "@/components/RoomPage";
import { StepButton } from "@/components/StepButton";
import styles from "@/components/room.module.css";
import design from "@/components/design.module.css";
import { applyChoice, OPTION_NAMES } from "@/lib/design";
import { formatCents, toCents } from "@/lib/money";
import { totalCents } from "@/lib/plan";
import { findDesign } from "../find-design";
import { SHOWROOM_SHOW_TECHPANEL } from "@/lib/show-room";

export default async function ResultPage({ params }: PageProps<"/room/[id]/result">) {
  const room = await findDesign(params);
  const { brief, options, redesign, sample } = room.design;
  const chosen = redesign && applyChoice(options, redesign);
  if (!chosen) redirect(`/room/${room.id}/options`);

  const { choice, option } = chosen;
  const total = totalCents(option.items);
  const version = Date.parse(redesign.createdAt);

  return (
    <RoomPage wide step={4} title="Your room, reimagined" intro={`${OPTION_NAMES[option.id]}: ${option.summary}`} sample={sample && SAMPLE_RESULT}>
      <div className={design.result}>
        <div>
          <ExampleViewer title="Your room" before={`/room/${room.id}/photo?v=${version}`} after={`/room/${room.id}/redesign?v=${version}`} width={room.photo.width} height={room.photo.height} beforeAlt="Your room now" afterAlt="Your room redesigned" />
          <p className={styles.hint}>This image is an impression, not a drawing to scale.</p>
        </div>
        <section className={design.option} aria-labelledby="changes">
          <h2 id="changes">Your changes</h2>
          <Changes option={option} itemNames={Object.fromEntries(brief.room.items.map((item) => [item.id, item.name]))} />
          <p className={design.total}>
            <span>Estimated total</span>
            <b>{formatCents(total)}</b>
          </p>
          <p className={design.left}>
            <span>Left of your {formatCents(toCents(brief.budget_usd))} budget</span>
            <b>{formatCents(toCents(brief.budget_usd) - total)}</b>
          </p>
          <p className={styles.hint}>Costs are estimates, not shop prices.</p>
        </section>
      </div>
      {!sample && emailSettings(process.env) && <EmailForm id={room.id} />}
      <div className={styles.confirmation}>
        <BrandIllustration state="saved" />
        <div>
          <h2>Your redesign and plan are saved</h2>
          <p>Keep this room&apos;s link to return to your image and changes.</p>
        </div>
      </div>
      <div className={`${styles.actions} ${design.create}`}>
        <Link className="button big" href={`/room/${room.id}/options`} prefetch={false}>
          Pick another option
        </Link>
        <StepButton secondary url={`/api/rooms/${room.id}/redesign`} next={`/room/${room.id}/result`} body={choice} working="Trying again…">
          Try again
        </StepButton>
        <p className={styles.hint}>Try again makes a new image of the same changes. It counts as one of today&apos;s redesigns.</p>
      </div>
      {SHOWROOM_SHOW_TECHPANEL && (
        <section className={design.option} aria-labelledby="brief">
          <h2 id="brief">The brief</h2>
          <p className={styles.hint}>The brief we received, the input to the image generator. Shown only when SHOWROOM_SHOW_TECHPANEL=on is set in the environment.</p>
          <div role="region" aria-labelledby="brief" tabIndex={0} style={{ whiteSpace: "pre-wrap", fontSize: 13, lineHeight: "19px" }}>
            {JSON.stringify(brief, null, 2)}
          </div>
        </section>
      )}
    </RoomPage>
  );
}
