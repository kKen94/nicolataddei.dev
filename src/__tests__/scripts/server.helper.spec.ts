import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { serveSite } from '../../../scripts/helpers/server.helper.ts';

describe('Given a build served while working on it', () => {
  it('Then its pages answer on this machine until it stops', async () => {
    expect.assertions(5);
    const folder = await mkdtemp(join(tmpdir(), 'served-'));
    await writeFile(join(folder, 'index.html'), '<p>The page</p>');

    const { address, stop } = await serveSite(0, folder);

    expect(address).toMatch(/^http:\/\/127\.0\.0\.1:[1-9]\d+\/$/);
    expect(await (await fetch(address)).text()).toBe('<p>The page</p>');
    expect((await fetch(`${address}missing`)).status).toBe(404);
    await stop();
    await expect(fetch(address)).rejects.toThrow('fetch failed');
    const again = await serveSite(Number(new URL(address).port), folder);
    expect(again.address, 'the port that was asked for').toBe(address);
    await again.stop();
    await rm(folder, { recursive: true });
  });
});
