export type CategoryId = string;

export type DepartmentId =
  | "produce"
  | "meat"
  | "seafood"
  | "deli"
  | "bakery"
  | "dairy"
  | "frozen"
  | "floral"
  | "pharmacy"
  | "health-beauty"
  | "prepared-foods"
  | "seasonal";

export type Location =
  | { type: "Aisle"; aisleNumber: number }
  | { type: "Department"; departmentId: DepartmentId }
  | { type: "Unassigned" };

export type LocationUnion = Location;

export interface Store {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

export interface StoreBranch {
  id: string;
  storeId: string;
  name: string;
  lastUsedAisleNumber: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface GroceryItem {
  id: string;
  name: string;
  categoryId: CategoryId | null;
  defaultQuantity: number | null;
  defaultUnit: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface StoreItemAssociation {
  id: string;
  storeBranchId: string;
  groceryItemId: string;
  location: Location;
  isRegular: boolean;
  createdAt: number;
  updatedAt: number;
}

/**
 * An immutable snapshot of a logical shopping location first visited during
 * the current trip.
 *
 * Department snapshots store only the stable department identifier, not a
 * historical display label. Unassigned locations do not have route snapshots.
 */
export type RouteVisitSnapshot =
  | {
      location: { type: "Aisle"; aisleNumber: number };
      firstPurchaseSequence: number;
    }
  | {
      location: { type: "Department"; departmentId: DepartmentId };
      firstPurchaseSequence: number;
    };

export interface ShoppingList {
  id: string;
  storeBranchId: string;
  nextAddSequence: number;
  nextPurchaseSequence: number;
  routeVisits: RouteVisitSnapshot[];
  createdAt: number;
  updatedAt: number;
}

export interface ShoppingListEntry {
  id: string;
  shoppingListId: string;
  groceryItemId: string;
  quantity: number | null;
  unit: string | null;
  addSequence: number;
  isPurchased: boolean;
  purchaseSequence: number | null;
  purchasedAt: number | null;
  createdAt: number;
  updatedAt: number;
}
