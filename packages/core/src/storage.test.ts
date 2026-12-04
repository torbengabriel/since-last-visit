import { beforeEach, describe, expect, it } from 'vitest';
import { createLocalStorage } from './storage';

describe('createLocalStorage', () => {
    beforeEach(() => localStorage.clear());

    it('returns null when nothing is stored yet', () => {
        expect(createLocalStorage().load('tickets')).toBeNull();
    });

    it('saves and loads IDs', () => {
        const storage = createLocalStorage();
        storage.save('tickets', ['1', '2']);
        expect(storage.load('tickets')).toEqual(['1', '2']);
    });

    it('keeps an empty list apart from "nothing stored"', () => {
        const storage = createLocalStorage();
        storage.save('tickets', []);
        expect(storage.load('tickets')).toEqual([]);
    });

    it('keeps different keys apart', () => {
        const storage = createLocalStorage();
        storage.save('tickets', ['1']);
        storage.save('comments', ['9']);
        expect(storage.load('tickets')).toEqual(['1']);
        expect(storage.load('comments')).toEqual(['9']);
    });

    it('treats broken or unknown data like a first visit', () => {
        const storage = createLocalStorage();
        localStorage.setItem('since-last-visit:a', 'not json');
        localStorage.setItem('since-last-visit:b', JSON.stringify(['1', '2'])); // old/unknown format
        localStorage.setItem('since-last-visit:c', JSON.stringify({ v: 1, ids: [1, 2] })); // numbers, not strings
        expect(storage.load('a')).toBeNull();
        expect(storage.load('b')).toBeNull();
        expect(storage.load('c')).toBeNull();
    });

    it('never throws when the storage itself fails', () => {
        const broken = {
            getItem() { throw new Error('blocked'); },
            setItem() { throw new Error('quota exceeded'); },
        } as unknown as Storage;

        const storage = createLocalStorage({ storage: broken });
        expect(() => storage.save('tickets', ['1'])).not.toThrow();
        expect(storage.load('tickets')).toBeNull();
    });
});
