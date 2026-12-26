import { visibleExamples } from "@/lib/show-room";
import { SiteMenu } from "./SiteMenu";
import { Wordmark } from "./Wordmark";

export function SiteHeader() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <Wordmark tagline responsive />
        <SiteMenu showRoom={visibleExamples().length > 0} />
      </header>
    </>
  );
}
