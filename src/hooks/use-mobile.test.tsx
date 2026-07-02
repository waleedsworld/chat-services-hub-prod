import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useIsMobile } from "./use-mobile";

type ChangeListener = () => void;

/**
 * Install a controllable window.matchMedia mock plus a mutable innerWidth so we
 * can drive the hook across the 768px breakpoint.
 */
function setViewport(width: number) {
  Object.defineProperty(window, "innerWidth", {
    writable: true,
    configurable: true,
    value: width,
  });
}

let listeners: ChangeListener[];

beforeEach(() => {
  listeners = [];
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: (_: string, cb: ChangeListener) => listeners.push(cb),
      removeEventListener: (_: string, cb: ChangeListener) => {
        listeners = listeners.filter((l) => l !== cb);
      },
      dispatchEvent: () => false,
    })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useIsMobile", () => {
  it("reports true when the viewport is narrower than the breakpoint", () => {
    setViewport(500);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(true);
  });

  it("reports false when the viewport is at or above the breakpoint", () => {
    setViewport(1024);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);
  });

  it("updates when a media query change event fires", () => {
    setViewport(1024);
    const { result } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    act(() => {
      setViewport(400);
      listeners.forEach((cb) => cb());
    });

    expect(result.current).toBe(true);
  });

  it("registers and later removes a change listener", () => {
    setViewport(800);
    const { unmount } = renderHook(() => useIsMobile());
    expect(listeners.length).toBe(1);
    unmount();
    expect(listeners.length).toBe(0);
  });
});
