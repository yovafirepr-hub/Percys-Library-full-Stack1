import { useEffect, useRef } from "react";
import { keysMatch, type ShortcutMap } from "../lib/shortcuts";

interface Bindings {
  next: () => void;
  prev: () => void;
  toggleFs: () => void;
  toggleStrip: () => void;
  exit: () => void;
  toggleBookmarks?: () => void;
  /** Jump to a fraction of the comic in [0,1]. Optional so callers
   *  that don't care about percentage jumps just skip the binding. */
  jumpFraction?: (fraction: number) => void;
  /** Step to the first / last page. */
  jumpHome?: () => void;
  jumpEnd?: () => void;
  /** Open the "go to page" prompt. */
  goto?: () => void;
  /** Reset zoom to 1 (Ctrl+0). */
  resetZoom?: () => void;
  /** Toggle the keyboard-shortcuts help overlay. */
  toggleHelp?: () => void;
  /** If false, ArrowUp/ArrowDown won't turn pages (useful for scroll modes). */
  allowVerticalArrowPaging?: boolean;
  /** Optional custom ArrowDown behavior when vertical paging is disabled. */
  onArrowDown?: () => void;
  /** Optional custom ArrowUp behavior when vertical paging is disabled. */
  onArrowUp?: () => void;
  shortcuts?: ShortcutMap;
}

export function useKeybinds(b: Bindings, enabled = true) {
  const bindingsRef = useRef(b);
  useEffect(() => {
    bindingsRef.current = b;
  }, [b]);

  useEffect(() => {
    if (!enabled) return;
    function onKey(e: KeyboardEvent) {
      const bind = bindingsRef.current;
      // Bail out only when the user is typing into a real text field —
      // not when focus is on the page/zoom slider (`<input type="range">`)
      // or a checkbox, because those don't accept text and we want our
      // global reader shortcuts (Arrow keys, Esc, etc.) to take over even
      // if the slider happens to hold focus. Without this, ArrowDown on
      // a focused slider would silently decrement the slider instead of
      // scrolling the comic, which is exactly the "click outside first"
      // bug users keep hitting.
      const target = e.target;
      if (target instanceof HTMLTextAreaElement) return;
      if (target instanceof HTMLInputElement) {
        const textTypes = new Set([
          "text",
          "search",
          "email",
          "password",
          "number",
          "url",
          "tel",
          "date",
          "datetime-local",
          "month",
          "time",
          "week",
        ]);
        if (textTypes.has(target.type)) return;
        // For non-text inputs (range, checkbox, radio, color, file…) we
        // still want our shortcut to run, but we also blur the control
        // so subsequent presses go to the document body and the slider
        // stops jittering as the user hits arrow keys.
        target.blur();
      }
      if (target instanceof HTMLElement && target.isContentEditable) return;
      // Ctrl+0 resets zoom. Handled before the digit-jumpFraction branch
      // because that branch explicitly excludes ctrl-modified digits.
      if ((e.ctrlKey || e.metaKey) && e.key === "0" && bind.resetZoom) {
        e.preventDefault();
        bind.resetZoom();
        return;
      }
      // Number keys 1..9 jump to roughly that decile of the comic; 0 = end.
      if (bind.jumpFraction && /^[0-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const n = parseInt(e.key, 10);
        bind.jumpFraction(n === 0 ? 1 : n / 10);
        return;
      }
      const nextKey = bind.shortcuts?.next ?? "ArrowRight";
      const prevKey = bind.shortcuts?.prev ?? "ArrowLeft";
      const fsKey = bind.shortcuts?.toggleFs ?? "f";
      const stripKey = bind.shortcuts?.toggleStrip ?? "t";
      const bookmarksKey = bind.shortcuts?.toggleBookmarks ?? "b";
      const gotoKey = bind.shortcuts?.goto ?? "g";
      const helpKey = bind.shortcuts?.toggleHelp ?? "?";
      const exitKey = bind.shortcuts?.exit ?? "Escape";
      // Match the user's customised bindings BEFORE the hard-coded
      // PageUp/PageDown/Space defaults. `keysMatch` makes single-letter
      // bindings work regardless of capitalisation (Shift+a, Caps Lock).
      if (keysMatch(nextKey, e.key)) {
        e.preventDefault();
        bind.next();
        return;
      }
      if (keysMatch(prevKey, e.key)) {
        e.preventDefault();
        bind.prev();
        return;
      }
      if (keysMatch(fsKey, e.key)) {
        e.preventDefault();
        bind.toggleFs();
        return;
      }
      if (keysMatch(stripKey, e.key)) {
        e.preventDefault();
        bind.toggleStrip();
        return;
      }
      if (keysMatch(bookmarksKey, e.key) && bind.toggleBookmarks) {
        e.preventDefault();
        bind.toggleBookmarks();
        return;
      }
      if (keysMatch(gotoKey, e.key) && bind.goto) {
        e.preventDefault();
        bind.goto();
        return;
      }
      if (keysMatch(helpKey, e.key) && bind.toggleHelp) {
        e.preventDefault();
        bind.toggleHelp();
        return;
      }
      if (keysMatch(exitKey, e.key)) {
        bind.exit();
        return;
      }
      switch (e.key) {
        case "PageDown":
        case " ":
          e.preventDefault();
          bind.next();
          break;
        case "ArrowDown":
          if (bind.allowVerticalArrowPaging === false) {
            if (bind.onArrowDown) {
              e.preventDefault();
              bind.onArrowDown();
            }
            return;
          }
          e.preventDefault();
          bind.next();
          break;
        case "PageUp":
          e.preventDefault();
          bind.prev();
          break;
        case "ArrowUp":
          if (bind.allowVerticalArrowPaging === false) {
            if (bind.onArrowUp) {
              e.preventDefault();
              bind.onArrowUp();
            }
            return;
          }
          e.preventDefault();
          bind.prev();
          break;
        case "Home":
          e.preventDefault();
          bind.jumpHome?.();
          break;
        case "End":
          e.preventDefault();
          bind.jumpEnd?.();
          break;
        default:
          break;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}
