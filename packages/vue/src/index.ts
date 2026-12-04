export {
    useSinceLastVisit,
    type UseSinceLastVisitOptions,
    type UseSinceLastVisitReturn,
} from './use-since-last-visit';

// Re-export so users only need one import.
export { createLocalStorage, type SeenStorage } from '@since-last-visit/core';
