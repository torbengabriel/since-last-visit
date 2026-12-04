import { beforeEach, describe, expect, it } from 'vitest';
import { createTracker } from './tracker';

describe('createTracker', () => {
    beforeEach(() => localStorage.clear());

    it('marks nothing as new on the first visit', () => {
        const tracker = createTracker({ key: 'tickets' });
        expect(tracker.isFirstVisit).toBe(true);
        expect(tracker.isNew('1')).toBe(false);
        expect(tracker.newIds(['1', '2'])).toEqual(new Set());
    });

    it('finds new IDs on the next visit', () => {
        createTracker({ key: 'tickets' }).commit(['1', '2']);

        const nextVisit = createTracker({ key: 'tickets' });
        expect(nextVisit.isFirstVisit).toBe(false);
        expect(nextVisit.isNew('1')).toBe(false);
        expect(nextVisit.isNew('3')).toBe(true);
        expect(nextVisit.newIds(['3', '1', '2'])).toEqual(new Set(['3']));
    });

    it('keeps the markers during the visit after commit', () => {
        createTracker({ key: 'tickets' }).commit(['1']);

        const visit = createTracker({ key: 'tickets' });
        visit.commit(['2', '1']); // e.g. user switched tabs for a moment
        expect(visit.isNew('2')).toBe(true);
    });

    it('clears the markers right away with markAllSeen', () => {
        createTracker({ key: 'tickets' }).commit(['1']);

        const visit = createTracker({ key: 'tickets' });
        visit.markAllSeen(['2', '1']);
        expect(visit.isNew('2')).toBe(false);
        expect(createTracker({ key: 'tickets' }).isNew('2')).toBe(false);
    });

    it('keeps seen IDs the list is not showing right now', () => {
        createTracker({ key: 'tickets' }).commit(['1', '2', '3']); // all pages

        createTracker({ key: 'tickets' }).commit(['1']); // only page 1 on screen

        const nextVisit = createTracker({ key: 'tickets' });
        expect(nextVisit.isNew('2')).toBe(false);
        expect(nextVisit.isNew('3')).toBe(false);
    });

    it('drops the oldest IDs when over maxIds', () => {
        createTracker({ key: 'tickets', maxIds: 3 }).commit(['1', '2', '3']);
        createTracker({ key: 'tickets', maxIds: 3 }).commit(['4']);

        const nextVisit = createTracker({ key: 'tickets', maxIds: 3 });
        expect(nextVisit.isNew('4')).toBe(false); // current IDs are kept
        expect(nextVisit.isNew('3')).toBe(true); // the oldest one was dropped
    });

    it('never drops IDs that are on screen, even above maxIds', () => {
        createTracker({ key: 'tickets', maxIds: 2 }).commit(['1', '2', '3']);

        const nextVisit = createTracker({ key: 'tickets', maxIds: 2 });
        expect(nextVisit.newIds(['1', '2', '3'])).toEqual(new Set());
    });

    it('still drops older IDs when the screen alone is above maxIds', () => {
        createTracker({ key: 'tickets', maxIds: 2 }).commit(['old']);
        createTracker({ key: 'tickets', maxIds: 2 }).commit(['1', '2', '3']);

        const nextVisit = createTracker({ key: 'tickets', maxIds: 2 });
        expect(nextVisit.isNew('1')).toBe(false); // on screen last time: kept
        expect(nextVisit.isNew('old')).toBe(true); // not on screen, over the limit: dropped
    });
});
