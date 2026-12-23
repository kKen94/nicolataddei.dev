import type { Page } from '@playwright/test';

/**
 * Finds the texts that nobody can read: the ones that leave the screen, that an element cuts, or that lie over another.
 * The drawings are left out, because their texts follow the drawing, and so is the link that skips the menu, which waits
 * off the screen for the keyboard.
 *
 * @param page The page, already open.
 * @returns What is wrong with each text, in a few words.
 */
export const unreadableTexts = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const screen = document.documentElement.clientWidth;
    const lines: { words: string; element: Element; left: number; right: number; top: number; bottom: number }[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const { currentNode: node } = walker;
      const element = node.parentElement;
      if (!element?.checkVisibility() || element.closest('svg, .skip') || !node.textContent?.trim()) {
        continue;
      }
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const { left, right, top, height } of range.getClientRects()) {
        // Only the middle of the line: above and below the letters there is room that may lie over anything.
        const [upper, lower] = [top + height / 4, top + (height * 3) / 4];
        lines.push({ words: node.textContent.trim(), element, left, right, top: upper, bottom: lower });
      }
    }

    const problems = new Set<string>();
    for (const [n, line] of lines.entries()) {
      if (line.left < -1 || line.right > screen + 1) {
        problems.add(`"${line.words}" leaves the screen`);
      }
      for (let box = line.element.closest('body *'); box; box = box.parentElement?.closest('body *') ?? null) {
        const { left, right, top, bottom } = box.getBoundingClientRect();
        const inside = line.left > left - 1 && line.right < right + 1 && line.top > top - 1 && line.bottom < bottom + 1;
        if (!inside && getComputedStyle(box).overflow !== 'visible') {
          problems.add(`"${line.words}" is cut`);
        }
      }
      for (const other of lines.slice(n + 1)) {
        const apart =
          line.right < other.left + 1 ||
          other.right < line.left + 1 ||
          line.bottom < other.top + 1 ||
          other.bottom < line.top + 1;
        if (!apart && !line.element.contains(other.element) && !other.element.contains(line.element)) {
          problems.add(`"${line.words}" lies over "${other.words}"`);
        }
      }
    }
    return [...problems];
  });
