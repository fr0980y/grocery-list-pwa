/** Pure helpers for constructing and inspecting embedded shopping-list route history. */
import type { Location, RouteVisitSnapshot } from "./entities";
import {
  isPositiveSafeInteger,
  isValidLocation,
  isValidRouteVisitHistory,
  isValidRouteVisitSnapshot,
} from "./validation";

/**
 * Returns the stable logical identity for a valid route location.
 *
 * @param location Candidate shopping location.
 * @returns An Aisle or Department identity, or null for Unassigned or invalid input.
 */
export function getRouteLocationIdentity(location: unknown): string | null {
  try {
    if (!isValidLocation(location)) return null;
    if (location.type === "Unassigned") return null;
    if (location.type === "Aisle") return `aisle:${location.aisleNumber}`;
    return `department:${location.departmentId}`;
  } catch {
    return null;
  }
}

/**
 * Determines whether valid route history already contains a location.
 *
 * @param routeVisits Candidate route-history snapshots.
 * @param location Candidate shopping location.
 * @returns True only for a valid Aisle or Department snapshot already present.
 */
export function isRouteLocationVisited(
  routeVisits: readonly RouteVisitSnapshot[],
  location: unknown,
): boolean {
  try {
    const identity = getRouteLocationIdentity(location);
    if (identity === null) return false;

    const identities = new Set<string>();
    let previousSequence = 0;
    let found = false;
    for (const snapshot of routeVisits) {
      if (!isValidRouteVisitSnapshot(snapshot)) return false;
      if (snapshot.firstPurchaseSequence <= previousSequence) return false;
      const snapshotIdentity = getRouteLocationIdentity(snapshot.location);
      if (snapshotIdentity === null) return false;
      if (identities.has(snapshotIdentity)) return false;
      identities.add(snapshotIdentity);
      previousSequence = snapshot.firstPurchaseSequence;
      if (snapshotIdentity === identity) found = true;
    }
    return found;
  } catch {
    return false;
  }
}

/**
 * Returns route history with a valid Aisle or Department location recorded.
 *
 * @param routeVisits Existing route-history snapshots.
 * @param location Route location to record.
 * @param firstPurchaseSequence Sequence assigned to the purchase that establishes
 * a new visit.
 * @param nextPurchaseSequenceAfterPurchase Owning-list purchase counter after
 * the purchase increments it, not the sequence assigned to this purchase.
 * @returns A valid history without mutations, unchanged in content for
 * Unassigned or existing locations, or null for invalid input.
 */
export function addRouteVisit(
  routeVisits: readonly RouteVisitSnapshot[],
  location: Location,
  firstPurchaseSequence: number,
  nextPurchaseSequenceAfterPurchase: number,
): RouteVisitSnapshot[] | null {
  try {
    if (!isPositiveSafeInteger(nextPurchaseSequenceAfterPurchase)) return null;
    if (!isPositiveSafeInteger(firstPurchaseSequence)) return null;
    if (firstPurchaseSequence >= nextPurchaseSequenceAfterPurchase) return null;
    if (!isValidRouteVisitHistory(
      routeVisits,
      nextPurchaseSequenceAfterPurchase,
    )) {
      return null;
    }

    if (!isValidLocation(location)) return null;
    if (location.type === "Unassigned") return [...routeVisits];

    const identity = getRouteLocationIdentity(location);
    if (identity === null) return null;
    if (isRouteLocationVisited(routeVisits, location)) return [...routeVisits];

    const snapshot: RouteVisitSnapshot =
      location.type === "Aisle"
        ? {
            location: {
              type: "Aisle",
              aisleNumber: location.aisleNumber,
            },
            firstPurchaseSequence,
          }
        : {
            location: {
              type: "Department",
              departmentId: location.departmentId,
            },
            firstPurchaseSequence,
          };

    const result = [...routeVisits, snapshot].sort(
      (left, right) =>
        left.firstPurchaseSequence - right.firstPurchaseSequence,
    );

    return isValidRouteVisitHistory(
      result,
      nextPurchaseSequenceAfterPurchase,
    )
      ? result
      : null;
  } catch {
    return null;
  }
}
