import { describe, expect, it } from "vitest";

describe("test infrastructure", () => {
  it("provides IndexedDB in the Node environment", () => {
    expect(globalThis.indexedDB).toBeDefined();
  });
});
