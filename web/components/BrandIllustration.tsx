import Image from "next/image";

/** Decorative artwork; equivalent state and instructions belong in the page copy. */
export function BrandIllustration({ state }: { state: "empty" | "saved" }) {
  return (
    <Image
      className="brand-illustration"
      src={state === "saved" ? "/brand/roomcove-plan-saved.webp" : "/brand/roomcove-results-empty.webp"}
      alt=""
      width={800}
      height={600}
      sizes="(max-width: 560px) 70vw, 280px"
      unoptimized
    />
  );
}
