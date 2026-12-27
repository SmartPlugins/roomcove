import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { IntroDeck } from "@/components/IntroDeck";
import { SiteFooter } from "@/components/SiteFooter";
import styles from "./intro.module.css";

export const metadata: Metadata = {
  title: "RoomCove | See the room before you spend",
  description: "RoomCove turns one photo of a room, a budget and a few answers into a costed redesign plan.",
};

const audiences = [
  ["Landlords and property managers", "who want to stage a furnished unit before listing it or showing it to tenants."],
  ["Home sellers and agents", "who want a room to look its best for viewings, without paying for a staging visit up front."],
  ["Renters and homeowners", "who want to refresh a bedroom, kitchen, or living room on a budget and see the result before they buy anything."],
  ["Designers and home stagers", "who want quick, cost-effective concept options to show clients."],
  ["Anyone unsure what a room could become", "who wants a clear plan instead of guesswork."],
];

const tiers = [
  ["Quick refresh", "About a third of the budget"],
  ["Balanced", "About two-thirds of the budget"],
  ["Full budget", "The whole budget"],
];

const checks = [
  "Costs are added in whole cents, and the budget is enforced. Items that do not fit are dropped, lowest-ranked paid items first.",
  "Walls, windows and doors stay where they are in the redesigned image.",
  "Items you say must stay are protected.",
  "A photo that is not an indoor room is rejected.",
];

export default function IntroPage() {
  const slides = [
    <section key="hero" className={styles.deckSlide} aria-labelledby="hero-title">
      <div className={styles.hero}>
        <h1 id="hero-title">See what the room can become, and what it costs, before you spend a cent.</h1>
        <p className={styles.lead}>
          RoomCove turns one photo of a room, a budget and a few answers into a costed redesign plan:
          a short room brief, three priced options, and a redesigned image of the one you pick.
        </p>
        <p><Link className={`button big ${styles.cta}`} href="/start">Start with a room photo</Link></p>
      </div>
    </section>,

    <section key="problem" className={styles.deckSlide} aria-labelledby="problem-title">
      <p className={styles.eyebrow}>The problem</p>
      <h2 id="problem-title">People struggle to see past what is there today, and bad assumptions get pricey.</h2>
      <div className={styles.cards}>
        <article className={styles.card}>
          <h3>How often</h3>
          <p>Every listing, staging job, or redesign hits this wall.</p>
        </article>
        <article className={styles.card}>
          <h3>What it costs</h3>
          <p>Paying for staging, or buying the wrong piece before knowing what works.</p>
        </article>
        <article className={styles.card}>
          <h3>What they do today</h3>
          <p>Guessing from photos, texting a friend, or waiting on a quote.</p>
        </article>
      </div>
    </section>,

    <section key="promise" className={styles.deckSlide} aria-labelledby="promise-title">
      <p className={styles.eyebrow}>The promise</p>
      <h2 id="promise-title">One photo and a budget in. Three costed options out.</h2>
      <div className={styles.cards}>
        <article className={styles.card}>
          <h3>Three costed options</h3>
          <p>Quick refresh, Balanced or Full budget, each with an itemized total.</p>
        </article>
        <article className={styles.card}>
          <h3>A redesigned image</h3>
          <p>A picture of the one you pick, with walls, windows and doors left in place.</p>
        </article>
        <article className={styles.card}>
          <h3>See it before you spend</h3>
          <p>A before and after slider, so you see the change before you buy anything.</p>
        </article>
      </div>
    </section>,

    <section key="who" className={styles.deckSlide} aria-labelledby="who-title">
      <p className={styles.eyebrow}>Who it is for</p>
      <h2 id="who-title">Anyone who has a room to change and a budget to keep.</h2>
      <ul className={styles.list}>
        {audiences.map(([who, why]) => (
          <li key={who}><strong>{who}</strong> {why}</li>
        ))}
      </ul>
    </section>,

    <section key="does" className={styles.deckSlide} aria-labelledby="core-title">
      <p className={styles.eyebrow}>What it does</p>
      <h2 id="core-title">One photo and a budget in. A costed plan out.</h2>
      <p className={styles.muted}>Start with one room photo, a budget, and a few constraints. You get:</p>
      <div className={styles.cards}>
        <article className={styles.card}>
          <h3>A room brief</h3>
          <p>A draft written from your photo and answers. Correct it before you continue.</p>
        </article>
        <article className={styles.card}>
          <h3>Three costed tiers</h3>
          <p>Changes ranked by impact, grouped into three options with an itemized breakdown that adds up to the total.</p>
        </article>
        <article className={styles.card}>
          <h3>A visual of your pick</h3>
          <p>A redesigned image of the direction you choose, with walls, windows and doors left in place.</p>
        </article>
      </div>
    </section>,

    <section key="tiers" className={styles.deckSlide} aria-labelledby="tiers-title">
      <p className={styles.eyebrow}>What it does</p>
      <h2 id="tiers-title">Three options to pick from.</h2>
      <div className={styles.cards}>
        {tiers.map(([name, share]) => (
          <article key={name} className={styles.card}>
            <strong>{name}</strong>
            <span className={styles.share}>{share}</span>
          </article>
        ))}
      </div>
      <p className={styles.note}>Costs are estimates. The image is an impression, not a drawing to scale.</p>
    </section>,

    <section key="features" className={styles.deckSlide} aria-labelledby="small-title">
      <p className={styles.eyebrow}>Two small features</p>
      <h2 id="small-title">Compare it, and describe it by voice.</h2>
      <div className={`${styles.cards} ${styles.cardsTwo}`}>
        <article className={styles.card}>
          <h3>Before and after slider</h3>
          <p>See the original and the redesign side by side in one view. Works with touch, mouse, and keyboard.</p>
        </article>
        <article className={styles.card}>
          <h3>Voice entry</h3>
          <p>Dictate the room details in one pass, then check the pre-filled inputs before anything is generated.</p>
        </article>
      </div>
    </section>,

    <section key="checks" className={styles.deckSlide} aria-labelledby="rules-title">
      <p className={styles.eyebrow}>What the app checks</p>
      <h2 id="rules-title">The AI drafts and draws. Code checks the numbers.</h2>
      <ul className={styles.list}>
        {checks.map((check) => (
          <li key={check}>{check}</li>
        ))}
      </ul>
    </section>,

    <section key="closing" className={`${styles.deckSlide} ${styles.closing}`} aria-labelledby="closing-title">
      <h2 id="closing-title">Start with one room.</h2>
      <p className={styles.muted}>Upload a photo, set a budget, and see the plan before you buy anything.</p>
      <p><Link className="button big" href="/">Start with a room photo</Link></p>
    </section>,
  ];

  return (
    <div className={styles.page} data-landing>
      <header className={styles.top}>
        <Link className={styles.mark} href="/intro" aria-label="RoomCove">
          <Image src="/brand/roomcove-logo-animated.gif" alt="RoomCove" width={1222} height={368} unoptimized priority />
        </Link>
      </header>

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <IntroDeck slides={slides} />
      </main>
      <SiteFooter />
    </div>
  );
}
