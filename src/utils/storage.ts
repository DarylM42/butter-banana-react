// Small helpers for saving JSON in localStorage.
// Only guest carts use them; everything else is saved in the database.

export function readJson<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
        return fallback; // corrupted data shouldn't crash the app
    }
}

export function writeJson(key: string, value: unknown): void {
    localStorage.setItem(key, JSON.stringify(value));
}
