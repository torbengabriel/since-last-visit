/** Where the seen IDs are kept. Swap it out for your own backend later. */
export interface SeenStorage {
    /** Returns the seen IDs, or `null` if there is nothing stored yet (first visit). */
    load(key: string): string[] | null;
    save(key: string, ids: readonly string[]): void;
}

type StoredData = { v: 1; ids: string[] };

function isStoredData(value: unknown): value is StoredData {
    return (
        typeof value === 'object' &&
        value !== null &&
        (value as StoredData).v === 1 &&
        Array.isArray((value as StoredData).ids) &&
        (value as StoredData).ids.every((id) => typeof id === 'string')
    );
}

export interface LocalStorageOptions {
    /** Prefix for all keys, so we don't clash with the app's own entries. */
    prefix?: string;
    /** Mainly for tests. Defaults to `window.localStorage`. */
    storage?: Storage;
}

export function createLocalStorage(options: LocalStorageOptions = {}): SeenStorage {
    const prefix = options.prefix ?? 'since-last-visit:';

    // Accessing localStorage can itself throw (privacy modes, sandboxed iframes)
    // or not exist at all (server-side rendering).
    function getStorage(): Storage | null {
        try {
            return options.storage ?? globalThis.localStorage ?? null;
        } catch {
            return null;
        }
    }

    return {
        load(key) {
            try {
                const raw = getStorage()?.getItem(prefix + key);
                if (raw == null) return null;

                const parsed: unknown = JSON.parse(raw);
                return isStoredData(parsed) ? parsed.ids : null;
            } catch {
                return null; // broken JSON or no access: behave like a first visit
            }
        },

        save(key, ids) {
            try {
                const data: StoredData = { v: 1, ids: [...ids] };
                getStorage()?.setItem(prefix + key, JSON.stringify(data));
            } catch {
                // Storage full or blocked. Losing "seen" state is better than crashing the app.
            }
        },
    };
}
