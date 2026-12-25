import type { Metadata } from "next";
import Link from "next/link";
import { AboutBackdrop } from "@/components/AboutBackdrop";
import { BrandMotion } from "@/components/BrandMotion";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "About RoomCove | A spark of possibility",
  description: "The story behind RoomCove: start with your own room, find the spark, and turn your ideas into a plan you can act on.",
};

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <SiteHeader animateLogo={false} />
      <main id="main-content" tabIndex={-1}>
        <section className={styles.hero} aria-labelledby="about-title">
          <AboutBackdrop />
          <div className={styles.heroContent}>
            <div className={styles.introduction}>
              <p className={styles.eyebrow}>About RoomCove</p>
              <h1 id="about-title">A spark of possibility.</h1>
              <p className={styles.lead}>Imagine seeing your room not as it is, but as it could be. The spark of an idea. The clarity of a plan. The confidence to move forward.</p>
            </div>
            <div className={`${styles.reveal} glass-panel`}>
              <BrandMotion variant="about" />
              <p className={styles.caption}>From an unfinished outline to a room, reimagined.</p>
            </div>
          </div>
        </section>

        <section className={styles.story} aria-labelledby="your-room">
          <div className={styles.storyGrid}>
            <div className={styles.copy}>
              <p className={styles.eyebrow}>Start with what&apos;s yours</p>
              <h2 id="your-room">It&apos;s still your room.</h2>
              <p>Most inspiration shows you someone else&apos;s home. RoomCove starts with yours: the same walls, windows and light, and the things you want to keep.</p>
              <p>It finds the spark between the room you have and the one you can picture, then gives you a plan you can afford.</p>
            </div>
            <aside className={styles.promise} aria-label="You stay in charge">
              <h3>You stay in charge.</h3>
              <ul>
                <li>Keep the things that matter to you.</li>
                <li>Choose the changes you want to make.</li>
                <li>Let your budget guide the possibilities.</li>
              </ul>
              <p>A redesign should feel like your next chapter.</p>
            </aside>
          </div>
        </section>

        <section className={styles.meaning} aria-labelledby="brand-story">
          <div className={styles.inner}>
            <p className={styles.eyebrow}>The idea behind the identity</p>
            <h2 id="brand-story">From sketch to spark.</h2>
            <p className={styles.sectionIntro}>Our reveal begins with an outline: structure, potential, and a room waiting for an idea. An amber spark brings the pieces together. Color returns, the letters find their place, and a clear identity emerges.</p>
            <div className={styles.colors}>
              <article className={styles.terracotta}><h3>Warm terracotta</h3><p>Comfort, creativity, home. The familiar things that make a room feel like yours.</p></article>
              <article className={styles.teal}><h3>Cool teal</h3><p>Clarity, strategy, precision. A way to turn a possibility into practical choices.</p></article>
              <article className={styles.amber}><h3>The amber spark</h3><p>The moment inspiration meets a plan. Cream surfaces catch that light and keep the room grounded.</p></article>
            </div>
          </div>
        </section>

        <section className={styles.path} aria-labelledby="path-forward">
          <div className={styles.inner}>
            <h2 id="path-forward">From an idea to your next step.</h2>
            <ol className={styles.steps}>
              <li><h3>Your room</h3><p>Start with a photo of the space you already have.</p></li>
              <li><h3>Your priorities</h3><p>Tell us what matters, what stays, and what you can spend.</p></li>
              <li><h3>Your possibilities</h3><p>Explore a new look and compare costed options.</p></li>
              <li><h3>Your next move</h3><p>Choose the changes you want, with a picture and a plan to guide you.</p></li>
            </ol>
            <div className={styles.invitation}>
              <p>You don&apos;t need someone else&apos;s home. Start with the possibilities in yours.</p>
              <Link className="button big" href="/start">Start my room</Link>
              <small>Costs are estimates to help you plan.</small>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
