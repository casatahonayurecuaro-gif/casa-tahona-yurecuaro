import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';

const filename = new URL('../wrangler.jsonc', import.meta.url);
const { config, error } = ts.parseConfigFileTextToJson(
  filename.pathname,
  readFileSync(filename, 'utf8'),
);
if (error) {
  throw new Error(ts.flattenDiagnosticMessageText(error.messageText, '\n'));
}

const variables = {};
for (const name of ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY']) {
  const value = config.vars?.[name];
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Configura ${name} en wrangler.jsonc.`);
  }
  variables[name] = value.trim();
}

const result = spawnSync('opennextjs-cloudflare', ['build'], {
  env: { ...process.env, ...variables },
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
