#!/usr/bin/env node
/**
 * On-demand database & Elasticsearch seed helper for the local Docker Compose stack.
 *
 * Usage:
 *   pnpm run seed                  # Re-seeds PostgreSQL + Elasticsearch
 *   pnpm run seed -- --stress 300  # Also inserts 300 synthetic words into PostgreSQL
 *   pnpm run seed -- --only postgres
 *   pnpm run seed -- --only es
 */

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const seedSqlPath = resolve(rootDir, 'provisioning/seed/01-seed.sql');

const dbUser = process.env.POSTGRES_USER || 'wordcloud';
const dbName = process.env.POSTGRES_DB || 'wordcloud';

const args = process.argv.slice(2);
const stressIndex = args.indexOf('--stress');
const stressCount = stressIndex !== -1 ? Math.max(0, parseInt(args[stressIndex + 1] || '0', 10)) : 0;
const onlyIndex = args.indexOf('--only');
const onlyTarget = onlyIndex !== -1 ? (args[onlyIndex + 1] || '').toLowerCase() : 'all';

if (onlyTarget === 'all' || onlyTarget === 'postgres') {
  let sql = readFileSync(seedSqlPath, 'utf8');

  if (stressCount > 0) {
    const palette = ['#5794F2', '#73BF69', '#FF9830', '#B877D9', '#F2CC0C', '#F2495C'];
    const extraRows = [];
    for (let i = 1; i <= stressCount; i++) {
      const weight = Math.max(1, Math.round(150 / Math.sqrt(i)));
      const color = palette[i % palette.length];
      extraRows.push(`('term_${i}', ${weight}, 'stress', '${color}')`);
    }
    sql += `\nINSERT INTO word_frequencies (word, count, category, color) VALUES\n${extraRows.join(',\n')};\n`;
  }

  console.log(`Seeding PostgreSQL database "${dbName}" via docker compose...`);
  execFileSync(
    'docker',
    ['compose', 'exec', '-T', 'postgres', 'psql', '-v', 'ON_ERROR_STOP=1', '-U', dbUser, '-d', dbName],
    {
      cwd: rootDir,
      input: sql,
      stdio: ['pipe', 'inherit', 'inherit'],
    }
  );
  console.log(
    stressCount > 0
      ? `Done! Re-seeded PostgreSQL base tables + ${stressCount} synthetic stress-test words.`
      : 'Done! Re-seeded PostgreSQL base tables.'
  );
}

if (onlyTarget === 'all' || onlyTarget === 'es' || onlyTarget === 'elasticsearch') {
  console.log('Seeding Elasticsearch index "mapcolonies-logs" via docker compose...');
  execFileSync('docker', ['compose', 'run', '--rm', 'es-seed'], {
    cwd: rootDir,
    stdio: 'inherit',
  });
}
