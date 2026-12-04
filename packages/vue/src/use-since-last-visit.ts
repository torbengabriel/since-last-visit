import {
    computed,
    getCurrentScope,
    onScopeDispose,
    ref,
    toValue,
    type ComputedRef,
    type MaybeRefOrGetter,
} from 'vue';
import { createTracker, onPageLeave, type SeenStorage } from '@since-last-visit/core';

export interface UseSinceLastVisitOptions<T> {
    /** Returns a stable, unique ID for an item. Numbers are turned into strings. */
    getId: (item: T) => string | number;
    /** Defaults to localStorage. */
    storage?: SeenStorage;
    /** How many seen IDs to keep at most. Defaults to 1000. */
    maxIds?: number;
}

export interface UseSinceLastVisitReturn<T> {
    /** Was this item unknown when the visit started? */
    isNew: (item: T) => boolean;
    /** How many items are new right now. */
    newCount: ComputedRef<number>;
    /** True if the user has never seen this list before. */
    isFirstVisit: boolean;
    /** Store everything as seen and clear the markers right away. */
    markAllSeen: () => void;
}

export function useSinceLastVisit<T>(
    key: string,
    items: MaybeRefOrGetter<readonly T[]>,
    options: UseSinceLastVisitOptions<T>,
): UseSinceLastVisitReturn<T> {
    const { getId, storage, maxIds } = options;
    const tracker = createTracker({ key, storage, maxIds });

    const currentIds = computed(() => toValue(items).map((item) => String(getId(item))));

    // The tracker itself isn't reactive. Bumping this tells Vue to recompute
    // after markAllSeen() changed the tracker's baseline.
    const baselineVersion = ref(0);

    const newIds = computed(() => {
        baselineVersion.value; // read it, so Vue tracks it as a dependency
        return tracker.newIds(currentIds.value);
    });

    const newCount = computed(() => newIds.value.size);

    function isNew(item: T): boolean {
        return newIds.value.has(String(getId(item)));
    }

    function commit() {
        tracker.commit(currentIds.value);
    }

    function markAllSeen() {
        tracker.markAllSeen(currentIds.value);
        baselineVersion.value++;
    }

    // Visit ends when the page is left (tab hidden/closed) ...
    const stopListening = onPageLeave(commit);

    // ... or when the component using this is removed, e.g. on route change.
    if (getCurrentScope()) {
        onScopeDispose(() => {
            stopListening();
            commit();
        });
    }

    return { isNew, newCount, isFirstVisit: tracker.isFirstVisit, markAllSeen };
}
