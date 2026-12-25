import { visibleExamples } from "@/lib/show-room";
import { SiteMenu } from "./SiteMenu";
import { Wordmark } from "./Wordmark";

export function SiteHeader({ animateLogo = true }: { animateLogo?: boolean }) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <Wordmark tagline responsive heart={animateLogo} />
        <SiteMenu showRoom={visibleExamples().length > 0} />
      </header>
    </>
  );
}
