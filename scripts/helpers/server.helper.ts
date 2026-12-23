import { context } from 'esbuild';

import { HOST, OUTPUT_FOLDER } from '../constants/build.constants.ts';

/**
 * Serves the last build on this machine only, to look at it while working. The tests use the server of the image.
 *
 * @param port The port to listen on; with 0 the system gives a free one.
 * @param folder The build to serve.
 * @returns The address of the site, and how to stop serving it.
 */
export const serveSite = async (
  port: number,
  folder: string = OUTPUT_FOLDER,
): Promise<{ readonly address: string; readonly stop: () => Promise<void> }> => {
  const server = await context({});
  const { hosts, port: given } = await server.serve({ servedir: folder, host: HOST, port });
  return { address: `http://${hosts.join()}:${given}/`, stop: () => server.dispose() };
};
