export interface GroceryCategory {
  readonly id: string;
  readonly label: string;
}

export interface ShoppingDepartment {
  readonly id: string;
  readonly label: string;
}

export const GROCERY_CATEGORIES = [
  { id: "produce", label: "Produce" },
  { id: "meat-seafood", label: "Meat & Seafood" },
  { id: "dairy-eggs", label: "Dairy & Eggs" },
  { id: "bakery", label: "Bakery" },
  { id: "deli", label: "Deli" },
  { id: "frozen-foods", label: "Frozen Foods" },
  { id: "pantry", label: "Pantry" },
  { id: "breakfast-cereal", label: "Breakfast & Cereal" },
  { id: "baking-supplies", label: "Baking Supplies" },
  { id: "condiments-sauces", label: "Condiments & Sauces" },
  { id: "beverages", label: "Beverages" },
  { id: "snacks-candy", label: "Snacks & Candy" },
  { id: "household", label: "Household" },
  { id: "personal-care", label: "Personal Care" },
  { id: "health-wellness", label: "Health & Wellness" },
  { id: "baby", label: "Baby" },
  { id: "pet-supplies", label: "Pet Supplies" },
] as const satisfies readonly GroceryCategory[];

export const SHOPPING_DEPARTMENTS = [
  { id: "produce", label: "Produce" },
  { id: "meat", label: "Meat" },
  { id: "seafood", label: "Seafood" },
  { id: "deli", label: "Deli" },
  { id: "bakery", label: "Bakery" },
  { id: "dairy", label: "Dairy" },
  { id: "frozen", label: "Frozen" },
  { id: "floral", label: "Floral" },
  { id: "pharmacy", label: "Pharmacy" },
  { id: "health-beauty", label: "Health & Beauty" },
  { id: "prepared-foods", label: "Prepared Foods" },
  { id: "seasonal", label: "Seasonal" },
] as const satisfies readonly ShoppingDepartment[];

export const CATEGORIES = GROCERY_CATEGORIES;
export const DEPARTMENTS = SHOPPING_DEPARTMENTS;
export const GROCERY_CATEGORY_DEFINITIONS = GROCERY_CATEGORIES;
export const SHOPPING_DEPARTMENT_DEFINITIONS = SHOPPING_DEPARTMENTS;
