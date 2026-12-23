/**
 * Finds an element the page always has.
 *
 * @param selector The selector of the element.
 * @param type The class it must be of.
 * @param root Where to look; the whole page by default.
 * @returns The element.
 * @throws When the page does not have it: the script and the page come from the same build, so that is a bug.
 */
export const findElement = <T extends Element>(
  selector: string,
  type: abstract new (...values: never[]) => T,
  root: ParentNode = document,
): T => {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) {
    throw new Error(`The page has no ${selector}`);
  }
  return element;
};

/**
 * Finds every element of a kind.
 *
 * @param selector The selector of the elements.
 * @param type The class they must be of; the others are left out.
 * @returns The elements, in the order of the page.
 */
export const findElements = <T extends Element>(selector: string, type: abstract new (...values: never[]) => T): T[] =>
  [...document.querySelectorAll(selector)].filter((element): element is T => element instanceof type);

/**
 * Reads what the page leaves on an element for the script, in a `data-` attribute.
 *
 * @param element The element.
 * @param name The name of the attribute, without `data-`.
 * @returns Its value.
 * @throws When the element does not have it, which is a bug, as in `findElement`.
 */
export const readData = (element: HTMLElement | SVGElement, name: string): string => {
  const value = element.dataset[name];
  if (value === undefined) {
    throw new Error(`The page has no data-${name} on ${element.localName}`);
  }
  return value;
};
