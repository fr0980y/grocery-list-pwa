export function normalizeName(name: string): string {
  return name.trim().toLocaleLowerCase("en-US");
}

export function normalizeOptionalText(value: string | null | undefined): string | null {
  if (value == null) return null;
  const normalized = value.trim();
  return normalized.length === 0 ? null : normalized;
}

export const normalizeNameForComparison = normalizeName;
