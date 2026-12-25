import Image from "next/image";
import Link from "next/link";
import { BrandMotion } from "./BrandMotion";

export function Wordmark({ tagline = false, responsive = false, heart = false }: { tagline?: boolean; responsive?: boolean; heart?: boolean }) {
  return (
    <Link className={tagline ? "mark mark-tagline" : "mark"} href="/#home">
      <picture>
        {tagline && responsive && <source media="(max-width: 1200px)" srcSet="/brand/roomcove-logo-horizontal.svg" />}
        <Image
          src={tagline ? "/brand/roomcove-logo-horizontal-tagline.svg" : "/brand/roomcove-logo-horizontal.svg"}
          alt={tagline ? "RoomCove: Your room, reimagined. Live it!" : "RoomCove"}
          width={2444}
          height={735}
          loading="eager"
        />
      </picture>
      {tagline && heart && <BrandMotion variant="header" />}
    </Link>
  );
}
