export function generateId(): string {
  return globalThis.crypto.randomUUID();
}

export const createEntityId = generateId;
export const generateUuid = generateId;
export const createId = generateId;
