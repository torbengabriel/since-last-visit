import { findNewIds } from './find-new-ids';
import { createLocalStorage, type SeenStorage } from './storage';

export interface TrackerOptions {
    /** Identifies the list, e.g. 'tickets' or `project-${id}-comments`. */
    key: string;
    /** Defaults to localStorage. */
    storage?: SeenStorage;
    /** How many seen IDs to keep at most. Defaults to 1000. */
    maxIds?: number;
}

export interface Tracker {
    /** True if there was nothing stored when this visit started. */
    readonly isFirstVisit: boolean;
    /** Was this ID unknown when the visit started? */
    isNew(id: string): boolean;
    /** All IDs in `currentIds` that are new compared to the start of the visit. */
    newIds(currentIds: readonly string[]): Set<string>;
    /** Visit is over: store everything as seen for the next visit. Markers stay for now. */
    commit(currentIds: readonly string[]): void;
    /** Store everything as seen and clear the markers right away. */
    markAllSeen(currentIds: readonly string[]): void;
}

export function createTracker(options: TrackerOptions): Tracker {
    const { key, storage = createLocalStorage(), maxIds = 1000 } = options;

    // Read once and freeze: this is what "new" is measured against during the visit.
    let baseline = storage.load(key);
    let baselineSet = baseline === null ? null : new Set(baseline);
    const isFirstVisit = baseline === null;

    function merge(currentIds: readonly string[]): string[] {
        // Current IDs first, then older ones the list isn't showing right now
        // (other pages, filters). Only those older ones get cut: everything on
        // screen is always kept, even if that's more than maxIds.
        const merged = new Set([...currentIds, ...(baseline ?? [])]);
        return [...merged].slice(0, Math.max(maxIds, currentIds.length));
    }

    return {
        isFirstVisit,

        isNew(id) {
            return baselineSet !== null && !baselineSet.has(id);
        },

        newIds(currentIds) {
            return findNewIds(baseline, currentIds);
        },

        commit(currentIds) {
            storage.save(key, merge(currentIds));
        },

        markAllSeen(currentIds) {
            const ids = merge(currentIds);
            storage.save(key, ids);
            baseline = ids;
            baselineSet = new Set(ids);
        },
    };
}
