import { getImageProps } from "next/image";

export function HeroBackdrop() {
  // Keep live copy separate from the two authored illustration compositions.
  const { props: desktop } = getImageProps({
    src: "/brand/roomcove-hero-desktop.webp", alt: "", width: 1600, height: 900,
    sizes: "100vw", loading: "eager", fetchPriority: "high", unoptimized: true,
  });

  return (
    <div className="backdrop room-backdrop" aria-hidden="true">
      <picture>
        <source media="(max-width: 900px)" srcSet="/brand/roomcove-hero-mobile.webp" width={900} height={1200} />
        <img {...desktop} alt="" />
      </picture>
    </div>
  );
}
