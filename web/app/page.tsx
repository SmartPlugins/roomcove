import Link from "next/link";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import Image from "next/image";
import { LandingTagline } from "@/components/LandingTagline";
import { HomeMarginLogo } from "@/components/HomeMarginLogo";
import { visibleExamples } from "@/lib/show-room";

const planItems = [
  { name: "Move the sofa to the long wall", cost: "Free" },
  { name: "Wool-blend rug", cost: "$180" },
  { name: "Storage ottoman", cost: "$110" },
  { name: "Linen curtains", cost: "$95" },
  { name: "Warm floor lamp", cost: "$60" },
];

export default function Home() {
  return (
    <div className="home">
      <SiteHeader />
      <HomeMarginLogo />
      <div className="hero" id="home">
        <HeroBackdrop />
        <main id="main-content" className="lead">
          <LandingTagline />
          <p className="rise d1">
            <span>Upload a photo, share your ideas and set your budget. </span>
            <span>See your own room redesigned, with a costed plan to make it real.</span>
          </p>
          <Link className="button big rise d2" href="/start">
            Room Studio
          </Link>
          {visibleExamples().length > 0 && (
            <Link className="see rise d2" href="/show-room">
              See examples in the Show Room
            </Link>
          )}
          <div className="landing-reveal glass-panel">
            <Image className="brand-reveal-poster" src="/brand/roomcove-brand-poster.png"
              alt="RoomCove: Your room, reimagined. Live it!" width={2444} height={735} unoptimized loading="eager" />
          </div>
        </main>
      </div>

      <section id="how">
        <div className="in">
          <h2>From one photo to a plan you can follow</h2>
          <ol className="steps">
            <li>
              <svg viewBox="0 0 320 200" aria-hidden="true">
                <path fill="#F7F0E2" d="M0 0h320v200H0z" />
                <path fill="#E0825F" d="M0 0h160v130L0 200z" />
                <path fill="#4C8A94" d="M320 0H160v130l160 70z" />
                <path fill="#EADDC4" d="m160 130 160 70H0z" />
                <path fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" d="M92 66V42h24M228 66V42h-24M92 134v24h24M228 134v24h-24" />
              </svg>
              <h3>Show us the room</h3>
              <p>Take a photo or upload one. Add your wall sizes if you know them.</p>
            </li>
            <li>
              <svg viewBox="0 0 320 200" aria-hidden="true">
                <path fill="#EADDC4" d="M0 0h320v200H0z" />
                <rect x="40" y="38" width="240" height="56" rx="16" fill="#fff" />
                <path stroke="#1F2A33" strokeWidth="6" strokeLinecap="round" d="M62 58h150M62 75h96" />
                <path stroke="#fff" strokeWidth="10" strokeLinecap="round" d="M45 138h230" />
                <path stroke="#C9735A" strokeWidth="10" strokeLinecap="round" d="M45 138h138" />
                <circle cx="183" cy="138" r="16" fill="#C9735A" stroke="#fff" strokeWidth="5" />
              </svg>
              <h3>Tell us what you want</h3>
              <p>Describe the feel you&apos;re after, what has to stay and what you can spend.</p>
            </li>
            <li>
              <svg viewBox="0 0 320 200" aria-hidden="true">
                <path fill="#CFC8BD" d="M0 0h160v130L0 200z" />
                <path fill="#BDB6AB" d="M160 0v130l-160 70h160z" />
                <path fill="#DAD4C9" d="M0 200 160 130v70z" />
                <path fill="#3A6F79" d="M160 0h160v200l-160-70z" />
                <path fill="#EADDC4" d="m160 130 160 70H160z" />
                <path fill="#F2A65A" d="M232 48q3 24 27 27-24 3-27 27-3-24-27-27 24-3 27-27z" />
                <path stroke="#fff" strokeWidth="5" d="M160 0v200" />
                <circle cx="160" cy="100" r="17" fill="#fff" />
                <path fill="none" stroke="#1F2A33" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" d="m155 94-6 6 6 6M165 94l6 6-6 6" />
              </svg>
              <h3>See it reimagined</h3>
              <p>Choose from three costed options, then compare your room before and after.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="get" id="get">
        <div className="in">
          <div>
            <h2>A new look that fits your budget</h2>
            <p>You get a picture of your own room, redesigned, and the list behind it: what to move, what to buy and what each change should cost.</p>
            <p>Don&apos;t want something? Untick it, and the total updates.</p>
          </div>
          <div className="plan">
            <h3>Living room, warmer and calmer</h3>
            <small>Example plan for a $500 budget</small>
            <ul>
              {planItems.map(({ name, cost }) => (
                <li key={name}>
                  <span>{name}</span>
                  <b>{cost}</b>
                </li>
              ))}
              <li className="total">
                <span>Total</span>
                <b>$445</b>
              </li>
            </ul>
            <small>Costs are estimates. $55 left to spend.</small>
          </div>
        </div>
      </section>

      <section className="about" id="about">
        <div className="in">
          <h2>It&apos;s still your room</h2>
          <div>
            <p>Most inspiration shows you someone else&apos;s home. RoomCove starts with yours: the same walls, windows and light, and the things you want to keep.</p>
            <p>It finds the spark between the room you have and the one you can picture, then gives you a plan you can afford.</p>
            <div className="about-actions">
              <Link className="button big" href="/start">
                Room Studio
              </Link>
              <Link className="outline" href="/about">
                Room Cove story
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
