import "server-only";

// The only place the app reads its AI keys. "server-only" makes the build fail
// if browser code ever imports this file.

export const oneMinKey = () => process.env.ONEMIN_API_KEY || null;
export const bflKey = () => process.env.BFL_API_KEY || null;
export const smallestKey = () => process.env.SMALLEST_API_KEY || null;
