import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UNDO_TIMEOUT_MS, useUndoDelete } from "../../src/hooks/useUndoDelete";
import { makeTask } from "../helpers";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useUndoDelete (data-model.md PendingDeletion.task, PendingDeletion.index)", () => {
  it("uses a 5-second window", () => {
    expect(UNDO_TIMEOUT_MS).toBe(5000);
  });

  it("holds one pending deletion and clears it after the timeout", () => {
    const { result } = renderHook(() => useUndoDelete());
    expect(result.current.pending).toBeNull();

    act(() => {
      result.current.hold({ task: makeTask(1), index: 0 });
    });
    expect(result.current.pending).toEqual({ task: makeTask(1), index: 0 });

    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(result.current.pending).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.pending).toBeNull();
  });

  it("replaces an earlier deletion and restarts the window", () => {
    const { result } = renderHook(() => useUndoDelete());
    act(() => {
      result.current.hold({ task: makeTask(1), index: 0 });
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    act(() => {
      result.current.hold({ task: makeTask(2), index: 1 });
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.pending).toEqual({ task: makeTask(2), index: 1 });
  });

  it("take returns the pending deletion and clears it", () => {
    const { result } = renderHook(() => useUndoDelete());
    act(() => {
      result.current.hold({ task: makeTask(1), index: 2 });
    });
    let taken: unknown;
    act(() => {
      taken = result.current.take();
    });
    expect(taken).toEqual({ task: makeTask(1), index: 2 });
    expect(result.current.pending).toBeNull();
  });

  it("take returns null when nothing is pending", () => {
    const { result } = renderHook(() => useUndoDelete());
    expect(result.current.take()).toBeNull();
  });

  it("clears its timer on unmount", () => {
    const { result, unmount } = renderHook(() => useUndoDelete());
    act(() => {
      result.current.hold({ task: makeTask(1), index: 0 });
    });
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
