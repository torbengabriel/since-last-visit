/**
 * Returns the IDs in `currentIds` that were not seen before.
 * `seenIds === null` means first visit: nothing counts as new yet.
 */
export function findNewIds(
    seenIds: readonly string[] | null,
    currentIds: readonly string[],
): Set<string> {
    if (seenIds === null) return new Set();

    const seen = new Set(seenIds);
    return new Set(currentIds.filter((id) => !seen.has(id)));
}
