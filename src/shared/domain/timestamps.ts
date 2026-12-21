export function createTimestamp(): number {
  return Date.now();
}

export const getCurrentTimestamp = createTimestamp;
export const timestampNow = createTimestamp;
