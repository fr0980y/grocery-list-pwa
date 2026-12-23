import { describe, expect, it, vi } from "vitest";
import {
  CATEGORIES,
  DEPARTMENTS,
  GROCERY_CATEGORIES,
  SHOPPING_DEPARTMENTS,
  type Location,
  type RouteVisitSnapshot,
  generateId,
  isNullableAisleNumber,
  isPositiveSafeInteger,
  isTimestamp,
  isValidLocation,
  isValidPurchaseState,
  isValidQuantity,
  addRouteVisit,
  getRouteLocationIdentity,
  isValidRouteVisitHistory,
  isValidRouteVisitSnapshot,
  isRouteLocationVisited,
  normalizeName,
  normalizeOptionalText,
  createTimestamp,
} from "./index";

describe("domain normalization", () => {
  it("trims and lowercases names for comparison", () => {
    expect(normalizeName("  Milk  ")).toBe("milk");
  });

  it("normalizes blank optional text to null", () => {
    expect(normalizeOptionalText("  \t")).toBeNull();
    expect(normalizeOptionalText(" bags ")).toBe("bags");
  });
});

describe("domain constants", () => {
  it("uses every exact approved grocery category label", () => {
    expect(GROCERY_CATEGORIES.map(({ label }) => label)).toEqual([
      "Produce",
      "Meat & Seafood",
      "Dairy & Eggs",
      "Bakery",
      "Deli",
      "Frozen Foods",
      "Pantry",
      "Breakfast & Cereal",
      "Baking Supplies",
      "Condiments & Sauces",
      "Beverages",
      "Snacks & Candy",
      "Household",
      "Personal Care",
      "Health & Wellness",
      "Baby",
      "Pet Supplies",
    ]);
    expect(CATEGORIES).toBe(GROCERY_CATEGORIES);
  });

  it("uses every exact approved department label", () => {
    expect(SHOPPING_DEPARTMENTS.map(({ label }) => label)).toEqual([
      "Produce",
      "Meat",
      "Seafood",
      "Deli",
      "Bakery",
      "Dairy",
      "Frozen",
      "Floral",
      "Pharmacy",
      "Health & Beauty",
      "Prepared Foods",
      "Seasonal",
    ]);
    expect(DEPARTMENTS).toBe(SHOPPING_DEPARTMENTS);
  });
});

describe("numeric validation", () => {
  it("accepts only positive safe-integer sequences and counters", () => {
    expect(isPositiveSafeInteger(1)).toBe(true);
    expect(isPositiveSafeInteger(Number.MAX_SAFE_INTEGER)).toBe(true);
    expect(isPositiveSafeInteger(0)).toBe(false);
    expect(isPositiveSafeInteger(-1)).toBe(false);
    expect(isPositiveSafeInteger(1.5)).toBe(false);
    expect(isPositiveSafeInteger(Number.MAX_SAFE_INTEGER + 1)).toBe(false);
    expect(isPositiveSafeInteger(NaN)).toBe(false);
    expect(isPositiveSafeInteger(Infinity)).toBe(false);
    expect(isPositiveSafeInteger("-1")).toBe(false);
    expect(isPositiveSafeInteger("42")).toBe(false);
  });

  it("validates nullable aisle values without a maximum", () => {
    expect(isNullableAisleNumber(null)).toBe(true);
    expect(isNullableAisleNumber(42)).toBe(true);
    expect(isNullableAisleNumber(Number.MAX_SAFE_INTEGER)).toBe(true);
    expect(isNullableAisleNumber(Number.MAX_SAFE_INTEGER + 1)).toBe(false);
    expect(isNullableAisleNumber(42.5)).toBe(false);
    expect(isNullableAisleNumber(NaN)).toBe(false);
    expect(isNullableAisleNumber(Infinity)).toBe(false);
    expect(isNullableAisleNumber("42")).toBe(false);
  });

  it("requires finite, nonnegative safe-integer timestamps", () => {
    expect(isTimestamp(0)).toBe(true);
    expect(isTimestamp(Date.now())).toBe(true);
    expect(isTimestamp(-1)).toBe(false);
    expect(isTimestamp(1.5)).toBe(false);
    expect(isTimestamp(NaN)).toBe(false);
    expect(isTimestamp(Infinity)).toBe(false);
    expect(isTimestamp(Number.MAX_SAFE_INTEGER + 1)).toBe(false);
    expect(isTimestamp("123")).toBe(false);
  });
});

describe("quantity validation", () => {
  it("accepts positive quantities with at most two decimal places", () => {
    expect(isValidQuantity(1)).toBe(true);
    expect(isValidQuantity(1.2)).toBe(true);
    expect(isValidQuantity(1.23)).toBe(true);
    expect(isValidQuantity(1.2300000000000002)).toBe(true);
    expect(isValidQuantity(null)).toBe(true);
  });

  it("rejects numeric strings explicitly", () => {
    expect(isValidQuantity("1")).toBe(false);
    expect(isValidQuantity("1.23")).toBe(false);
    expect(isValidQuantity("42")).toBe(false);
  });

  it("rejects zero, negative, nonfinite, and three-decimal quantities", () => {
    expect(isValidQuantity(0)).toBe(false);
    expect(isValidQuantity(-1)).toBe(false);
    expect(isValidQuantity(NaN)).toBe(false);
    expect(isValidQuantity(Infinity)).toBe(false);
    expect(isValidQuantity(1e-10)).toBe(false);
    expect(isValidQuantity(1.2300000005)).toBe(false);
    expect(isValidQuantity(1.234)).toBe(false);
    expect(isValidQuantity(1.229999)).toBe(false);
    expect(isValidQuantity(1.001)).toBe(false);
    expect(isValidQuantity(1.005)).toBe(false);
  });

  it("does not use an increasing EPSILON tolerance at large magnitudes", () => {
    expect(isValidQuantity(1e12 + 0.001)).toBe(false);
    expect(isValidQuantity(1e12 + 0.009)).toBe(false);
  });

  it("does not impose an arbitrary quantity maximum", () => {
    expect(isValidQuantity(1e100)).toBe(true);
  });

  it("accepts harmless floating-point noise but rejects genuine excess precision", () => {
    expect(isValidQuantity(1.23 + Number.EPSILON)).toBe(true);
    expect(isValidQuantity(1.2300000000000002)).toBe(true);
    expect(isValidQuantity(1.2301)).toBe(false);
    expect(isValidQuantity(1.234)).toBe(false);
  });
});

describe("location and purchase-state validation", () => {
  it("accepts all approved location forms", () => {
    expect(isValidLocation({ type: "Aisle", aisleNumber: 7 })).toBe(true);
    expect(isValidLocation({ type: "Aisle", aisleNumber: Number.MAX_SAFE_INTEGER })).toBe(true);
    expect(isValidLocation({ type: "Department", departmentId: "produce" })).toBe(true);
    expect(isValidLocation({ type: "Unassigned" })).toBe(true);
    expect(isValidLocation({ type: "Aisle", aisleNumber: 0 })).toBe(false);
    expect(isValidLocation({ type: "Department", departmentId: "unknown" })).toBe(false);
  });

  it.each([
    ["null", null],
    ["array", []],
    ["undefined primitive", undefined],
    ["string primitive", "Aisle"],
    ["number primitive", 7],
    ["boolean primitive", true],
    ["symbol primitive", Symbol("Aisle")],
    ["unknown variant", { type: "Shelf", aisleNumber: 7 }],
    ["missing aisleNumber", { type: "Aisle" }],
    ["missing departmentId", { type: "Department" }],
    ["unapproved symbol key", { type: "Aisle", aisleNumber: 7, [Symbol("extra")]: true }],
    [
      "object whose getter throws",
      Object.defineProperty({}, "type", {
        get() {
          throw new Error("getter failure");
        },
      }),
    ],
    [
      "proxy whose ownKeys throws",
      new Proxy(
        { type: "Aisle", aisleNumber: 7 },
        {
          ownKeys() {
            throw new Error("ownKeys failure");
          },
        },
      ),
    ],
  ])("rejects malformed location: %s", (_description, location) => {
    expect(isValidLocation(location)).toBe(false);
  });

  it("rejects fields that do not belong to a location variant", () => {
    expect(isValidLocation({ type: "Unassigned", aisleNumber: 7 })).toBe(false);
    expect(isValidLocation({ type: "Unassigned", departmentId: "produce" })).toBe(false);
    expect(isValidLocation({ type: "Aisle", aisleNumber: 7, departmentId: "produce" })).toBe(false);
    expect(isValidLocation({ type: "Department", departmentId: "produce", aisleNumber: 7 })).toBe(false);
    expect(isValidLocation({ type: "Aisle", aisleNumber: 7, extra: true })).toBe(false);
  });

  it("requires purchased metadata together", () => {
    expect(isValidPurchaseState(true, 1, 123)).toBe(true);
    expect(isValidPurchaseState(true, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)).toBe(true);
    expect(isValidPurchaseState(true, null, 123)).toBe(false);
    expect(isValidPurchaseState(true, 1, null)).toBe(false);
    expect(isValidPurchaseState(false, null, null)).toBe(true);
    expect(isValidPurchaseState(false, 1, 123)).toBe(false);
  });

  it("rejects invalid purchase sequences and purchased timestamps", () => {
    expect(isValidPurchaseState(true, 0, 123)).toBe(false);
    expect(isValidPurchaseState(true, -1, 123)).toBe(false);
    expect(isValidPurchaseState(true, 1.5, 123)).toBe(false);
    expect(isValidPurchaseState(true, NaN, 123)).toBe(false);
    expect(isValidPurchaseState(true, Infinity, 123)).toBe(false);
    expect(isValidPurchaseState(true, "1", 123)).toBe(false);
    expect(isValidPurchaseState(true, Number.MAX_SAFE_INTEGER + 1, 123)).toBe(false);

    expect(isValidPurchaseState(true, 1, -1)).toBe(false);
    expect(isValidPurchaseState(true, 1, 1.5)).toBe(false);
    expect(isValidPurchaseState(true, 1, NaN)).toBe(false);
    expect(isValidPurchaseState(true, 1, Infinity)).toBe(false);
    expect(isValidPurchaseState(true, 1, "123")).toBe(false);
    expect(isValidPurchaseState(true, 1, Number.MAX_SAFE_INTEGER + 1)).toBe(false);
  });
});

describe("route visit validation", () => {
  it("accepts valid Aisle and Department snapshots", () => {
    expect(
      isValidRouteVisitSnapshot({
        location: { type: "Aisle", aisleNumber: 7 },
        firstPurchaseSequence: 1,
      }),
    ).toBe(true);
    expect(
      isValidRouteVisitSnapshot({
        location: { type: "Department", departmentId: "produce" },
        firstPurchaseSequence: 2,
      }),
    ).toBe(true);
  });

  it("rejects Unassigned snapshots and invalid Department locations", () => {
    expect(
      isValidRouteVisitSnapshot({
        location: { type: "Unassigned" },
        firstPurchaseSequence: 1,
      }),
    ).toBe(false);
    expect(
      isValidRouteVisitSnapshot({
        location: { type: "Department", departmentId: "unknown" },
        firstPurchaseSequence: 1,
      }),
    ).toBe(false);
  });

  it("rejects invalid or non-positive Aisle numbers", () => {
    for (const aisleNumber of [0, -1, 1.5, NaN, Infinity, "7", Number.MAX_SAFE_INTEGER + 1]) {
      expect(
        isValidRouteVisitSnapshot({
          location: { type: "Aisle", aisleNumber },
          firstPurchaseSequence: 1,
        }),
      ).toBe(false);
    }
  });

  it("rejects snapshot fields that belong to historical display data or extras", () => {
    expect(
      isValidRouteVisitSnapshot({
        location: { type: "Department", departmentId: "produce", label: "Produce" },
        firstPurchaseSequence: 1,
      }),
    ).toBe(false);
    expect(
      isValidRouteVisitSnapshot({
        location: { type: "Aisle", aisleNumber: 7 },
        firstPurchaseSequence: 1,
        extra: true,
      }),
    ).toBe(false);
  });

  it("rejects invalid, non-positive, and unsafe purchase sequences", () => {
    for (const firstPurchaseSequence of [
      0,
      -1,
      1.5,
      NaN,
      Infinity,
      "1",
      Number.MAX_SAFE_INTEGER + 1,
    ]) {
      expect(
        isValidRouteVisitSnapshot({
          location: { type: "Aisle", aisleNumber: 7 },
          firstPurchaseSequence,
        }),
      ).toBe(false);
    }
  });

  it("accepts an empty route history and a valid ascending history", () => {
    expect(isValidRouteVisitHistory([], 1)).toBe(true);
    expect(
      isValidRouteVisitHistory(
        [
          {
            location: { type: "Aisle", aisleNumber: 7 },
            firstPurchaseSequence: 1,
          },
          {
            location: { type: "Department", departmentId: "produce" },
            firstPurchaseSequence: 3,
          },
        ],
        4,
      ),
    ).toBe(true);
  });

  it("rejects duplicate logical locations", () => {
    expect(
      isValidRouteVisitHistory(
        [
          {
            location: { type: "Aisle", aisleNumber: 7 },
            firstPurchaseSequence: 1,
          },
          {
            location: { type: "Aisle", aisleNumber: 7 },
            firstPurchaseSequence: 2,
          },
        ],
        3,
      ),
    ).toBe(false);
  });

  it("rejects duplicate purchase sequences", () => {
    expect(
      isValidRouteVisitHistory(
        [
          {
            location: { type: "Aisle", aisleNumber: 7 },
            firstPurchaseSequence: 1,
          },
          {
            location: { type: "Department", departmentId: "produce" },
            firstPurchaseSequence: 1,
          },
        ],
        3,
      ),
    ).toBe(false);
  });

  it("rejects sequences greater than or equal to the next purchase sequence", () => {
    expect(
      isValidRouteVisitHistory(
        [
          {
            location: { type: "Aisle", aisleNumber: 7 },
            firstPurchaseSequence: 3,
          },
        ],
        3,
      ),
    ).toBe(false);
    expect(
      isValidRouteVisitHistory(
        [
          {
            location: { type: "Department", departmentId: "produce" },
            firstPurchaseSequence: 4,
          },
        ],
        3,
      ),
    ).toBe(false);
  });

  it("rejects route histories that are not in ascending sequence order", () => {
    expect(
      isValidRouteVisitHistory(
        [
          {
            location: { type: "Aisle", aisleNumber: 7 },
            firstPurchaseSequence: 2,
          },
          {
            location: { type: "Department", departmentId: "produce" },
            firstPurchaseSequence: 1,
          },
        ],
        3,
      ),
    ).toBe(false);
  });

  it("rejects malformed route-history containers", () => {
    expect(isValidRouteVisitHistory(null, 3)).toBe(false);
    expect(isValidRouteVisitHistory({}, 3)).toBe(false);
    expect(isValidRouteVisitHistory([], 0)).toBe(false);
  });

  it("returns false when malformed array-backed data throws during inspection", () => {
    const malformedArrayProxy = new Proxy([], {
      get(_target, property) {
        if (property === Symbol.iterator) {
          throw new Error("throwing iterator");
        }
        return Reflect.get([], property);
      },
    });

    expect(isValidRouteVisitHistory(malformedArrayProxy, 3)).toBe(false);
  });
});

describe("route history helpers", () => {
  it("gets Aisle and Department logical identities", () => {
    expect(getRouteLocationIdentity({ type: "Aisle", aisleNumber: 7 })).toBe(
      "aisle:7",
    );
    expect(
      getRouteLocationIdentity({
        type: "Department",
        departmentId: "produce",
      }),
    ).toBe("department:produce");
  });

  it("returns no identity for Unassigned or malformed locations", () => {
    expect(getRouteLocationIdentity({ type: "Unassigned" })).toBeNull();
    expect(getRouteLocationIdentity({ type: "Department", departmentId: "unknown" })).toBeNull();
    expect(getRouteLocationIdentity({ type: "Aisle", aisleNumber: 0 })).toBeNull();
    expect(getRouteLocationIdentity({ type: "Aisle", aisleNumber: 7, extra: true })).toBeNull();
  });

  it("detects existing Aisle and Department visits", () => {
    const history = [
      {
        location: { type: "Aisle", aisleNumber: 7 } as const,
        firstPurchaseSequence: 1,
      },
      {
        location: { type: "Department", departmentId: "produce" } as const,
        firstPurchaseSequence: 3,
      },
    ];

    expect(
      isRouteLocationVisited(history, { type: "Aisle", aisleNumber: 7 }),
    ).toBe(true);
    expect(
      isRouteLocationVisited(history, {
        type: "Department",
        departmentId: "produce",
      }),
    ).toBe(true);
    expect(
      isRouteLocationVisited(history, {
        type: "Department",
        departmentId: "dairy",
      }),
    ).toBe(false);
  });

  it("rejects a later malformed snapshot after finding the requested location", () => {
    const history = [
      {
        location: { type: "Aisle", aisleNumber: 7 } as const,
        firstPurchaseSequence: 1,
      },
      {
        location: { type: "Department", departmentId: "unknown" } as const,
        firstPurchaseSequence: 3,
      },
    ];

    expect(
      isRouteLocationVisited(
        history as unknown as readonly RouteVisitSnapshot[],
        { type: "Aisle", aisleNumber: 7 },
      ),
    ).toBe(false);
  });

  it("rejects a later duplicate location after finding the requested location", () => {
    const history = [
      {
        location: { type: "Aisle", aisleNumber: 7 } as const,
        firstPurchaseSequence: 1,
      },
      {
        location: { type: "Aisle", aisleNumber: 7 } as const,
        firstPurchaseSequence: 3,
      },
    ];

    expect(
      isRouteLocationVisited(history, { type: "Aisle", aisleNumber: 7 }),
    ).toBe(false);
  });

  it("rejects an out-of-order snapshot after finding the requested location", () => {
    const history = [
      {
        location: { type: "Aisle", aisleNumber: 7 } as const,
        firstPurchaseSequence: 3,
      },
      {
        location: { type: "Department", departmentId: "produce" } as const,
        firstPurchaseSequence: 2,
      },
    ];

    expect(
      isRouteLocationVisited(history, { type: "Aisle", aisleNumber: 7 }),
    ).toBe(false);
  });

  it("returns true for a valid history containing the requested location", () => {
    const history = [
      {
        location: { type: "Aisle", aisleNumber: 7 } as const,
        firstPurchaseSequence: 1,
      },
      {
        location: { type: "Department", departmentId: "produce" } as const,
        firstPurchaseSequence: 3,
      },
    ];

    expect(
      isRouteLocationVisited(history, { type: "Aisle", aisleNumber: 7 }),
    ).toBe(true);
  });

  it("adds new Aisle and Department visits in sequence order", () => {
    const history = [
      {
        location: { type: "Aisle", aisleNumber: 7 } as const,
        firstPurchaseSequence: 3,
      },
    ];

    const withDepartment = addRouteVisit(
      history,
      { type: "Department", departmentId: "produce" },
      5,
      6,
    );
    expect(withDepartment).toEqual([
      {
        location: { type: "Aisle", aisleNumber: 7 },
        firstPurchaseSequence: 3,
      },
      {
        location: { type: "Department", departmentId: "produce" },
        firstPurchaseSequence: 5,
      },
    ]);

    const withEarlierAisle = addRouteVisit(
      history,
      { type: "Aisle", aisleNumber: 2 },
      1,
      4,
    );
    expect(withEarlierAisle).toEqual([
      {
        location: { type: "Aisle", aisleNumber: 2 },
        firstPurchaseSequence: 1,
      },
      {
        location: { type: "Aisle", aisleNumber: 7 },
        firstPurchaseSequence: 3,
      },
    ]);
  });

  it("preserves an existing snapshot and prevents duplicate logical locations", () => {
    const existingSnapshot = Object.freeze({
      location: Object.freeze({ type: "Aisle", aisleNumber: 7 } as const),
      firstPurchaseSequence: 2,
    });
    const history = Object.freeze([existingSnapshot]);

    const result = addRouteVisit(
      history,
      { type: "Aisle", aisleNumber: 7 },
      5,
      6,
    );

    expect(result).toEqual(history);
    expect(result?.[0]).toBe(existingSnapshot);
  });

  it("treats valid Unassigned as a no-op", () => {
    const history = [
      {
        location: { type: "Aisle", aisleNumber: 7 } as const,
        firstPurchaseSequence: 2,
      },
    ];

    expect(
      addRouteVisit(
        history,
        { type: "Unassigned" },
        3,
        4,
      ),
    ).toEqual(history);
  });

  it("rejects invalid or unsafe sequence values and counter boundaries", () => {
    for (const sequence of [0, -1, 1.5, NaN, Infinity, "2", Number.MAX_SAFE_INTEGER + 1]) {
      expect(
        addRouteVisit(
          [],
          { type: "Aisle", aisleNumber: 7 },
          sequence as number,
          10,
        ),
      ).toBeNull();
    }
    expect(
      addRouteVisit(
        [],
        { type: "Aisle", aisleNumber: 7 },
        4,
        4,
      ),
    ).toBeNull();
    expect(
      addRouteVisit(
        [],
        { type: "Aisle", aisleNumber: 7 },
        5,
        4,
      ),
    ).toBeNull();
  });

  it("rejects invalid locations and invalid history", () => {
    expect(
      addRouteVisit(
        [],
        { type: "Aisle", aisleNumber: 0 },
        1,
        2,
      ),
    ).toBeNull();
    expect(
      addRouteVisit(
        [],
        { type: "Department", departmentId: "unknown" } as unknown as Location,
        1,
        2,
      ),
    ).toBeNull();
    expect(
      addRouteVisit(
        [
          {
            location: { type: "Aisle", aisleNumber: 7 },
            firstPurchaseSequence: 2,
          },
          {
            location: { type: "Department", departmentId: "produce" },
            firstPurchaseSequence: 1,
          },
        ],
        { type: "Aisle", aisleNumber: 3 },
        3,
        4,
      ),
    ).toBeNull();
  });

  it("does not mutate the input array or existing snapshots", () => {
    const existingSnapshot = {
      location: { type: "Aisle", aisleNumber: 7 } as const,
      firstPurchaseSequence: 3,
    };
    const history = [existingSnapshot];
    const originalHistory = [...history];
    const originalSnapshot = { ...existingSnapshot };

    const result = addRouteVisit(
      history,
      { type: "Department", departmentId: "produce" },
      5,
      6,
    );

    expect(history).toEqual(originalHistory);
    expect(existingSnapshot).toEqual(originalSnapshot);
    expect(result).not.toBe(history);
  });
});

describe("IDs and timestamps", () => {
  it("uses crypto.randomUUID for generated IDs", () => {
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn(() => "00000000-0000-4000-8000-000000000000"),
    });
    expect(generateId()).toBe("00000000-0000-4000-8000-000000000000");
    vi.unstubAllGlobals();
  });

  it("creates a finite, nonnegative timestamp", () => {
    expect(isTimestamp(createTimestamp())).toBe(true);
  });
});
