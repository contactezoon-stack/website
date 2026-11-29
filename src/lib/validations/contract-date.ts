export function isContractDate(value: unknown): value is string {
  return typeof value === "string"
    && /^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value)
    && new Date(`${value}T00:00:00Z`).toJSON()?.slice(0, 10) === value;
}

export function requireContractDate(value: string): string {
  if (!isContractDate(value)) throw new Error("أدخل تاريخًا صحيحًا بصيغة YYYY-MM-DD");
  return value;
}
