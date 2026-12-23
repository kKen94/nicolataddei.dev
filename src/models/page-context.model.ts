import type { Language } from './language.type.ts';
import type { PageAssets } from './page-assets.model.ts';
import type { Translate } from './translate.type.ts';

/** What a piece of the page needs to write itself. */
export interface PageContext {
  readonly language: Language;
  readonly t: Translate;
  readonly assets: PageAssets;
}
