/**
 * Build-time guard for flow lessons.
 *
 * Every [[Term]] marker in a flow lesson's strings must have a matching entry
 * in that lesson's `glossary` array (case-insensitive, exact term text).
 * Without this check, the Glossary fallback renders unmatched markers as plain
 * text, silently hiding a missing definition from the learner.
 *
 * Run automatically by `npm run build`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const dirs = [
  fileURLToPath(new URL('../src/data/flow/', import.meta.url)),
  fileURLToPath(new URL('../src/data/lessons/', import.meta.url))
]
let failures = 0

for (const dir of dirs) {
  const files = readdirSync(dir).filter(f => /\.(jsx|js)$/.test(f)).sort()
  for (const file of files) {
  const src = readFileSync(join(dir, file), 'utf8')
  const defined = new Set(
    [...src.matchAll(/\{\s*term:\s*'((?:[^'\\]|\\.)*)'/g)]
      .map(m => m[1].replace(/\\'/g, "'").trim().toLowerCase())
  )
  const used = new Set([...src.matchAll(/\[\[([^\]]+)\]\]/g)].map(m => m[1].trim()))
  const missing = [...used].filter(t => !defined.has(t.toLowerCase()))
  if (missing.length) {
    failures += missing.length
    console.error(`Glossary check FAILED in ${dir}/${file}:`)
    for (const t of missing) console.error(`  [[${t}]] has no definition`)
  } else {
    console.log(`Glossary check OK: ${dir}/${file} (${used.size} markers, ${defined.size} defined terms)`)
  }
}
}

if (failures) {
  console.error(`\n${failures} undefined [[term]] marker(s). Add them to the lesson's glossary before building.`)
  process.exit(1)
}
