import { cp, readdir, rm } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);

// The Pages source is the repository root. Remove old hashed bundles before copying the build.
await rm(new URL('assets/', root), { recursive: true, force: true });
for (const name of await readdir(dist)) {
  await cp(new URL(name, dist), new URL(name, root), { recursive: true });
}
