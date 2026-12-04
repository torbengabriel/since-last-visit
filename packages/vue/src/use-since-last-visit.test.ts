import { beforeEach, describe, expect, it } from 'vitest';
import { effectScope, ref, type Ref } from 'vue';
import { useSinceLastVisit } from './use-since-last-visit';

type Item = { id: number };
const getId = (item: Item) => item.id;

/** Runs the composable like a component would, and gives us a way to "unmount" it. */
function visit(items: Ref<Item[]>) {
    const scope = effectScope();
    const result = scope.run(() => useSinceLastVisit('tickets', items, { getId }))!;
    return { ...result, leave: () => scope.stop() };
}

describe('useSinceLastVisit', () => {
    beforeEach(() => localStorage.clear());

    it('marks nothing on the first visit, then new items on the next one', () => {
        const items = ref<Item[]>([{ id: 1 }, { id: 2 }]);

        const first = visit(items);
        expect(first.isFirstVisit).toBe(true);
        expect(first.newCount.value).toBe(0);
        first.leave(); // unmount: saves the visit

        items.value = [{ id: 3 }, ...items.value];
        const second = visit(items);
        expect(second.isNew({ id: 3 })).toBe(true);
        expect(second.isNew({ id: 1 })).toBe(false);
        expect(second.newCount.value).toBe(1);
        second.leave();
    });

    it('updates reactively when items are added during the visit', () => {
        const items = ref<Item[]>([{ id: 1 }]);
        visit(items).leave();

        const current = visit(items);
        expect(current.newCount.value).toBe(0);

        items.value = [{ id: 2 }, ...items.value];
        expect(current.newCount.value).toBe(1);
        current.leave();
    });

    it('clears the markers right away with markAllSeen', () => {
        const items = ref<Item[]>([{ id: 1 }]);
        visit(items).leave();

        items.value = [{ id: 2 }, ...items.value];
        const current = visit(items);
        expect(current.newCount.value).toBe(1);

        current.markAllSeen();
        expect(current.newCount.value).toBe(0);
        expect(current.isNew({ id: 2 })).toBe(false);
        current.leave();
    });
});
