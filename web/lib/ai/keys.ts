import "server-only";

// The only place the app reads its AI keys. "server-only" makes the build fail
// if browser code ever imports this file. The model keys live in n8n; only the
// speech-to-text key is read here.

export const smallestKey = () => process.env.SMALLEST_API_KEY || null;
