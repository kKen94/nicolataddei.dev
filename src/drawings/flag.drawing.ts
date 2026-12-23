import { html } from '#helpers';
import type { Language } from '#models';

const FLAGS: Readonly<Record<Language, string>> = {
  it: html`<path fill="#fff" d="M0 0h60v40H0z"/><path fill="#008c45" d="M0 0h20v40H0z"/><path fill="#cd212a" d="M40 0h20v40H40z"/>`,
  en: html`<path fill="#012169" d="M0 0h60v40H0z"/>
    <path stroke="#fff" stroke-width="8" d="m0 0 60 40M60 0 0 40"/>
    <clipPath id="quarters"><path d="M30 20h30v20zv20H0zH0V0zV0h30z"/></clipPath>
    <path stroke="#c8102e" stroke-width="5.4" clip-path="url(#quarters)" d="m0 0 60 40M60 0 0 40"/>
    <path stroke="#fff" stroke-width="13.4" d="M30 0v40M0 20h60"/>
    <path stroke="#c8102e" stroke-width="8" d="M30 0v40M0 20h60"/>`,
};

/**
 * The flag that leads to the page in another language.
 *
 * @param language The language it leads to.
 * @returns The SVG element.
 */
export const flagDrawing = (language: Language): string =>
  html`<svg viewBox="0 0 60 40" aria-hidden="true">${FLAGS[language]}</svg>`;
