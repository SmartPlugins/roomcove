export type ConnectionHint = { saveData?: boolean; effectiveType?: string; downlink?: number };

/** Background video is an enhancement: an unknown connection stays on the still. */
export function hasFastConnection(connection?: ConnectionHint): boolean {
  if (!connection || connection.saveData) return false;
  if (connection.effectiveType && connection.effectiveType !== "4g") return false;
  if (connection.downlink !== undefined && (!Number.isFinite(connection.downlink) || connection.downlink < 1.5)) return false;
  return connection.effectiveType === "4g" || typeof connection.downlink === "number";
}
