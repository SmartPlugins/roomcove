import type { Metadata } from "next";

// The address is the only key to a room, so keep it out of search engines and
// out of the details sent to other sites.
export const metadata: Metadata = {
  title: "My room | RoomCove",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function RoomLayout({ children }: LayoutProps<"/room/[id]">) {
  return children;
}
