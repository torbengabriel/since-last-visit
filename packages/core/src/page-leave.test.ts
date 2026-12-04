import { afterEach, describe, expect, it, vi } from 'vitest';
import { onPageLeave } from './page-leave';

// happy-dom's visibilityState is read-only, so we override it for the tests.
let visibility: DocumentVisibilityState = 'visible';
Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => visibility,
});

function setVisibility(state: DocumentVisibilityState) {
    visibility = state;
    document.dispatchEvent(new Event('visibilitychange'));
}

describe('onPageLeave', () => {
    afterEach(() => {
        visibility = 'visible';
    });

    it('calls back when the page becomes hidden', () => {
        const callback = vi.fn();
        const stop = onPageLeave(callback);

        setVisibility('hidden');
        expect(callback).toHaveBeenCalledTimes(1);
        stop();
    });

    it('does not call back when the page becomes visible again', () => {
        const callback = vi.fn();
        const stop = onPageLeave(callback);

        setVisibility('visible');
        expect(callback).not.toHaveBeenCalled();
        stop();
    });

    it('calls back on pagehide', () => {
        const callback = vi.fn();
        const stop = onPageLeave(callback);

        window.dispatchEvent(new Event('pagehide'));
        expect(callback).toHaveBeenCalledTimes(1);
        stop();
    });

    it('stops listening after cleanup', () => {
        const callback = vi.fn();
        const stop = onPageLeave(callback);
        stop();

        setVisibility('hidden');
        window.dispatchEvent(new Event('pagehide'));
        expect(callback).not.toHaveBeenCalled();
    });
});
