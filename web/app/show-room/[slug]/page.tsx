import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExampleViewer } from "@/components/ExampleViewer";
import { RoomPage } from "@/components/RoomPage";
import { formatCents, toCents } from "@/lib/money";
import { imageAddress, SHOWROOM_SHOW_TECHPANEL, visibleExamples } from "@/lib/show-room";
import styles from "../show-room.module.css";

// Any other address, such as an unpublished example in production, answers 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return visibleExamples().map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: PageProps<"/show-room/[slug]">): Promise<Metadata> {
  const { example } = await findExample(params);
  return { title: `${example.title} | Show Room | RoomCove`, description: example.summary };
}

export default async function ExamplePage({ params }: PageProps<"/show-room/[slug]">) {
  const { example, previous, next } = await findExample(params);
  const { id, title, published, width, height, alt, words, budgetUsd, instruction, brief, result } = example;
  return (
    <RoomPage
      wide
      title={title}
      titleEnd={<ExamplePager previous={previous} next={next} className={styles.titleNav} />}
      before={
        <Link className={styles.back} href={`/show-room#${id}`}>
          ← Show Room
        </Link>
      }
    >
      <div className={styles.sections}>
        <section className={styles.view} aria-label="The picture">
          <ExampleViewer title={title} before={imageAddress(example, "before")} after={imageAddress(example, "after")} width={width} height={height} beforeAlt={alt} afterAlt={result.alt} fitHeight={80} />
          <p className={styles.caption}>Made by AI with {result.model}. An impression, not a drawing to scale.</p>
        </section>

        <div className={styles.pair}>
          <section className={styles.card} aria-labelledby="request">
            <h2 id="request">The request</h2>
            <p className={styles.source}>Example request written by RoomCove</p>
            <blockquote>{words}</blockquote>
            {budgetUsd !== undefined && <p className={styles.budget}>Budget: {formatCents(toCents(budgetUsd))}</p>}
          </section>

          <section className={`${styles.card} ${styles.outcome}`} aria-labelledby="outcome">
            <h2 id="outcome">How it turned out</h2>
            <h3>What changed</h3>
            <List items={result.changed} />
            <h3>What stayed</h3>
            <List items={result.stayed} />
            <h3>What the AI got wrong</h3>
            {result.issues.length > 0 ? <List items={result.issues} /> : <p>Nothing that we spotted.</p>}
          </section>
        </div>

        <div className={SHOWROOM_SHOW_TECHPANEL ? styles.pair : styles.single}>
          <section className={styles.card} aria-labelledby="instruction">
            <h2 id="instruction">What RoomCove sent to the AI</h2>
            <p className={styles.source}>The exact instruction, sent with the photo</p>
            {/* Focusable, so the arrow keys can scroll it. */}
            <div className={styles.instruction} role="region" aria-labelledby="instruction" tabIndex={0}>
              {instruction}
            </div>
          </section>

          {SHOWROOM_SHOW_TECHPANEL && (
            <section className={styles.card} aria-labelledby="reply">
              <h2 id="reply">The brief</h2>
              <p className={styles.source}>The brief that went into the image, for the build. It shows only when SHOWROOM_SHOW_TECHPANEL is on or true in the environment.</p>
              <div className={`${styles.instruction} ${styles.brief}`} role="region" aria-labelledby="reply" tabIndex={0}>
                {brief ? JSON.stringify(brief, null, 2) : "No brief saved for this room yet."}
              </div>
            </section>
          )}
        </div>

        {!published && <p className={styles.source}>Not published yet: only people running the app in development can see this room.</p>}
      </div>

      <div className={styles.more}>
        <Link className="button big" href="/start">
          Try it with your room
        </Link>
        <ExamplePager previous={previous} next={next} className={styles.others} />
      </div>
    </RoomPage>
  );
}

async function findExample(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const examples = visibleExamples();
  const index = examples.findIndex(({ id }) => id === slug);
  if (index === -1) notFound();
  return { example: examples[index], previous: examples[index - 1], next: examples[index + 1] };
}

/** Previous and next example links. The same pair is used at the title and at the bottom of the page. */
function ExamplePager({ previous, next, className }: { previous?: { id: string }; next?: { id: string }; className: string }) {
  return (
    <nav className={className} aria-label="Other examples">
      {previous && <Link href={`/show-room/${previous.id}`}>← Previous</Link>}
      {next && <Link href={`/show-room/${next.id}`}>Next →</Link>}
    </nav>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
