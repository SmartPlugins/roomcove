import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

const nextConfig: NextConfig = {
  // The shared brand stylesheet lives beside web/, inside this repository.
  turbopack: { root: fileURLToPath(new URL("..", import.meta.url)) },
  // Files ending in .dev.ts are pages for development only. A production build
  // doesn't see them, so their addresses don't exist there.
  pageExtensions: process.env.NODE_ENV === "development" ? ["dev.ts", "ts", "tsx"] : ["ts", "tsx"],
  // Only the logo goes through the image optimiser. It caches what it serves,
  // which must never happen to a visitor's room photo.
  images: { localPatterns: [{ pathname: "/brand/**" }] },
  // Cache Components stays off: it sends part of a page before the room is looked
  // up, so a wrong room address would answer 200 instead of 404.
  cacheComponents: false,
};

export default nextConfig;
