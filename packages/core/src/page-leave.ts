/**
 * Calls `callback` when the user leaves the page: tab switched, minimized,
 * closed, or the app sent to the background on mobile.
 * Returns a function that stops listening.
 */
export function onPageLeave(callback: () => void): () => void {
    // No browser (e.g. server-side rendering): nothing to listen to.
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return () => {};
    }

    const handleVisibilityChange = () => {
        if (document.visibilityState === 'hidden') callback();
    };
    const handlePageHide = () => callback();

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('pagehide', handlePageHide);
    };
}
