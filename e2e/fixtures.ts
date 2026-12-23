import { test as base, expect } from '@playwright/test';

/**
 * A warning of Firefox about the code that the tests themselves run in the page, to which it gives this name. One of
 * them comes when a test looks at a page that is still loading.
 */
const ABOUT_THE_TESTS = /^\[JavaScript Warning: .*\{file: "debugger eval code" line: \d+\}\]$/s;

/**
 * The tests' own `test`, with two checks on in every one: no request leaves for another site, and the browser has
 * nothing to complain about, such as an error of the script, a missing file, or something the security policy stops. A
 * test that makes it complain on purpose empties the list of the complaints.
 */
export const test = base.extend<{ noInternet: undefined; complaints: string[] }>({
  noInternet: [
    async ({ context, baseURL }, use) => {
      const home = new URL(baseURL ?? 'http://invalid').origin;
      const escaped: string[] = [];
      await context.route(
        url => url.origin !== home,
        async route => {
          escaped.push(`${route.request().method()} ${route.request().url()}`);
          await route.abort('blockedbyclient');
        },
      );
      await use(undefined);
      expect(escaped, 'requests that left for the internet').toEqual([]);
    },
    { auto: true },
  ],
  complaints: [
    async ({ page }, use) => {
      const complaints: string[] = [];
      page.on('pageerror', ({ message }) => complaints.push(message));
      page.on('console', message => {
        if (['error', 'warning'].includes(message.type()) && !ABOUT_THE_TESTS.test(message.text())) {
          complaints.push(message.text());
        }
      });
      // Not every browser writes in the console what the policy stops, but all of them say it to the page.
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', ({ violatedDirective, blockedURI }) => {
          reportError(new Error(`The security policy stopped ${blockedURI} (${violatedDirective})`));
        });
      });
      await use(complaints);
      expect(complaints, 'what the browser complained about').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
