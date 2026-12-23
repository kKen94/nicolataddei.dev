import { ENTITIES, TEXTS } from '#constants';
import type { Language, Translate } from '#models';

/**
 * The texts of a language.
 *
 * @param language The language of the page.
 * @returns A function that gives a text by its key.
 */
export const translator =
  (language: Language): Translate =>
  key =>
    TEXTS[language][key];

/**
 * A text of the page as it is read: the texts are HTML, and what is not HTML wants neither tags nor entities.
 *
 * @param text The text, with its tags.
 * @returns The words.
 */
export const plainText = (text: string): string =>
  text.replace(/<[^>]+>/g, '').replace(/&(#?\w+);/g, (entity, name: string) => {
    const character = ENTITIES[name];
    if (character === undefined) {
      throw new Error(`No text is known for ${entity}: add it to ENTITIES`);
    }
    return character;
  });
