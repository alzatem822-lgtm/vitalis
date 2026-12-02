// Invalid JSON behaves like an empty list so the demo can still open.
export function readList<T>(key: string): T[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function writeList<T>(key: string, records: T[]): void {
  localStorage.setItem(key, JSON.stringify(records));
}
