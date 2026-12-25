// Runs work on one file at a time, so two requests can't overwrite each other.
// It covers one server process. Cloud storage will need its own way to do this.

const shared = globalThis as typeof globalThis & { roomCoveQueues?: Map<string, Promise<unknown>> };
const queues = (shared.roomCoveQueues ??= new Map());

export async function exclusive<T>(key: string, work: () => Promise<T>): Promise<T> {
  const previous = queues.get(key) ?? Promise.resolve();
  const current = previous.catch(() => undefined).then(work);
  queues.set(key, current);
  try {
    return await current;
  } finally {
    if (queues.get(key) === current) queues.delete(key);
  }
}
