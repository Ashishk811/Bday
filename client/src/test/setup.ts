import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(cleanup);

// Browser features that jsdom does not have. Without WebGL the page uses its 2D version, which is what these tests cover.
vi.stubGlobal('matchMedia', (query: string) => ({
  matches: query.includes('min-width'),
  media: query,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}));

class ObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
vi.stubGlobal('IntersectionObserver', ObserverStub);
vi.stubGlobal('ResizeObserver', ObserverStub);

HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as never;
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};
HTMLDialogElement.prototype.close = function close() {
  this.open = false;
};
window.scrollTo = vi.fn() as never;
Element.prototype.scrollIntoView = vi.fn();

// Confetti draws on a real canvas; the Playwright tests cover it in a browser.
vi.mock('canvas-confetti', () => ({
  default: Object.assign(vi.fn(), { reset: vi.fn(), create: vi.fn(() => Object.assign(vi.fn(), { reset: vi.fn() })), shapeFromPath: vi.fn(() => 'circle') }),
}));
