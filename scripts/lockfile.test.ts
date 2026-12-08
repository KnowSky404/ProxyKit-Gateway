import { expect, test } from 'bun:test';
import pkg from '../package.json';

test('direct tooling dependencies use exact versions', () => {
  for (const [name, version] of Object.entries(pkg.devDependencies)) {
    expect(version, name).toMatch(
      /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/,
    );
  }
});

test('runtime and deployment scripts use the Cloudflare CLI entry point', () => {
  for (const [name, command] of Object.entries(pkg.scripts)) {
    expect(command, name).not.toMatch(/(?:^|[\s;&|])wrangler(?:\s|$)/);
  }
  expect(pkg.scripts.dev).toMatch(/^cf dev(?:\s|$)/);
  expect(pkg.scripts.types).toMatch(/^cf workers types(?:\s|$)/);
  expect(pkg.scripts.build).toMatch(/^cf build(?:\s|$)/);
});

test('locked dependencies use the public HTTPS npm registry, independent of local mirrors', async () => {
  const lock = Bun.JSONC.parse(await Bun.file('bun.lock').text()) as {
    packages: Record<string, [string, string]>;
  };
  for (const [name, [, url]] of Object.entries(lock.packages)) {
    expect(url, name).toStartWith('https://registry.npmjs.org/');
  }
});
