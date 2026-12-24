import { renderHook, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { validateTitle, type ValidTitle } from "../../src/domain/title";
import { useTasks } from "../../src/hooks/useTasks";
import { createTaskStore } from "../../src/state/taskStore";
import { fixedNow, idSequence, makeTask, testId } from "../helpers";

const KEY = "todo-app.tasks";

export function setupHook(initialTasks = [makeTask(1)]) {
  const store = createTaskStore({
    storage: localStorage,
    storageKey: KEY,
    initialTasks,
    eventTarget: window,
  });
  const hook = renderHook(() => useTasks(store, { newId: idSequence(), now: fixedNow }));
  return { store, hook };
}

export function title(text: string): ValidTitle {
  const result = validateTitle(text);
  if (!result.ok) throw new Error(`invalid test title: ${text}`);
  return result.title;
}

export function saved(): unknown {
  return (JSON.parse(localStorage.getItem(KEY) ?? "null") as { tasks: unknown } | null)?.tasks;
}

describe("useTasks", () => {
  it("exposes the store state", () => {
    const { hook } = setupHook();
    expect(hook.result.current.tasks).toEqual([makeTask(1)]);
    expect(hook.result.current.saveError).toBe(false);
    expect(hook.result.current.syncError).toBeNull();
  });

  it("add appends a new active task and persists it", () => {
    const { hook } = setupHook();
    act(() => {
      hook.result.current.add(title("Buy milk"));
    });
    const expected = {
      id: testId(1000),
      title: "Buy milk",
      completed: false,
      createdAt: "2026-12-09T12:00:00.000Z",
    };
    expect(hook.result.current.tasks).toEqual([makeTask(1), expected]);
    expect(saved()).toEqual([makeTask(1), expected]);
  });

  it("toggle flips completion and persists it", () => {
    const { hook } = setupHook([makeTask(1), makeTask(2)]);
    act(() => {
      hook.result.current.toggle(makeTask(1).id);
    });
    expect(hook.result.current.tasks).toEqual([makeTask(1, { completed: true }), makeTask(2)]);
    expect(saved()).toEqual([makeTask(1, { completed: true }), makeTask(2)]);
  });

  describe("remove and undo", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    it("remove deletes the task from storage and opens the undo window", () => {
      const { hook } = setupHook([makeTask(1), makeTask(2), makeTask(3)]);
      act(() => {
        hook.result.current.remove(makeTask(2).id);
      });
      expect(hook.result.current.tasks).toEqual([makeTask(1), makeTask(3)]);
      expect(saved()).toEqual([makeTask(1), makeTask(3)]);
      expect(hook.result.current.pendingDeletion).toEqual({ task: makeTask(2), index: 1 });
    });

    it("undo restores the task in place, persists it, and returns its id", () => {
      const { hook } = setupHook([makeTask(1), makeTask(2), makeTask(3)]);
      act(() => {
        hook.result.current.remove(makeTask(2).id);
      });
      let restored: string | null = null;
      act(() => {
        restored = hook.result.current.undo();
      });
      expect(restored).toBe(makeTask(2).id);
      expect(hook.result.current.tasks).toEqual([makeTask(1), makeTask(2), makeTask(3)]);
      expect(saved()).toEqual([makeTask(1), makeTask(2), makeTask(3)]);
      expect(hook.result.current.pendingDeletion).toBeNull();
    });

    it("undo after the window expires does nothing", () => {
      const { hook } = setupHook([makeTask(1)]);
      act(() => {
        hook.result.current.remove(makeTask(1).id);
      });
      act(() => {
        vi.advanceTimersByTime(5000);
      });
      let restored: string | null = "unset";
      act(() => {
        restored = hook.result.current.undo();
      });
      expect(restored).toBeNull();
      expect(hook.result.current.tasks).toEqual([]);
    });

    it("remove ignores an unknown id", () => {
      const { hook } = setupHook([makeTask(1)]);
      act(() => {
        hook.result.current.remove(makeTask(9).id);
      });
      expect(hook.result.current.tasks).toEqual([makeTask(1)]);
      expect(hook.result.current.pendingDeletion).toBeNull();
    });
  });
});
