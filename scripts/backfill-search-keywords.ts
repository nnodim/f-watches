/**
 * Backfill `searchKeywords` on every product.
 *
 * Put this at scripts/backfill-search-keywords.ts, then run:
 *
 *   npx payload run scripts/backfill-search-keywords.ts --dry-run   # preview only
 *   npx payload run scripts/backfill-search-keywords.ts             # write changes
 *   npx payload run scripts/backfill-search-keywords.ts --force     # rewrite even if unchanged
 *
 * `payload run` loads your .env and payload.config for you.
 * Keep `variants` and the "parts" list identical to hooks/buildSearchKeywords.ts.
 */
import configPromise from '@payload-config'
import { getPayload } from 'payload'

console.log('backfill: script loaded')

const DRY_RUN = process.argv.includes('--dry-run')
const FORCE = process.argv.includes('--force')
const BATCH = 100

const idOf = (v: any) => (v && typeof v === 'object' ? v.id : v)

const variants = (s: string) => {
  const t = s.toLowerCase()
  return [t, t.replace(/[-_]/g, ' '), t.replace(/[^a-z0-9]/g, '')]
}

/** Load a whole collection once and return id -> title, avoiding one query per product. */
async function titleMap(payload: any, collection: string) {
  const map = new Map<string, string>()
  const res = await payload.find({
    collection,
    depth: 0,
    limit: 0,
    pagination: false,
    select: { title: true },
  })
  for (const d of res.docs) map.set(String(d.id), d.title)
  return map
}

async function run() {
  const payload = await getPayload({ config: configPromise })

  const [brands, collections, models] = await Promise.all([
    titleMap(payload, 'categories'),
    titleMap(payload, 'watchCollections'),
    titleMap(payload, 'watchModels'),
  ])

  const lookup = (map: Map<string, string>, v: any) => {
    const id = idOf(v)
    return id != null ? map.get(String(id)) : undefined
  }

  let page = 1
  let scanned = 0
  let updated = 0
  let unchanged = 0
  let skippedEmpty = 0
  const failed: { id: string | number; title?: string; error: string }[] = []

  while (true) {
    const res = await payload.find({
      collection: 'products',
      depth: 0,
      draft: false,
      limit: BATCH,
      page,
      sort: 'createdAt',
    })

    for (const p of res.docs as any[]) {
      scanned++

      const parts = [
        p.title,
        p.model,
        lookup(brands, p.brand),
        lookup(collections, p.watchCollection),
        lookup(models, p.watchModel),
      ].filter(Boolean) as string[]

      if (!parts.length) {
        skippedEmpty++
        continue
      }

      const keywords = Array.from(new Set(variants(parts.join(' ')))).join(' ')

      if (!FORCE && p.searchKeywords === keywords) {
        unchanged++
        continue
      }

      if (DRY_RUN) {
        updated++
        console.log(`[dry-run] ${p.title}\n          -> ${keywords}`)
        continue
      }

      try {
        await payload.update({
          collection: 'products',
          id: p.id,
          data: { searchKeywords: keywords },
          depth: 0,
          draft: false,
          // stop the afterChange hook from revalidating the homepage for every product
          context: { disableRevalidate: true },
        })
        updated++
        console.log(`updated  ${p.title}`)
      } catch (err) {
        failed.push({ id: p.id, title: p.title, error: (err as Error).message })
        console.error(`FAILED   ${p.title}: ${(err as Error).message}`)
      }
    }

    if (!res.hasNextPage) break
    page++
  }

  console.log('\n──────── summary ────────')
  console.log(`mode:            ${DRY_RUN ? 'dry run (nothing written)' : 'write'}`)
  console.log(`scanned:         ${scanned}`)
  console.log(`${DRY_RUN ? 'would update' : 'updated'}:    ${updated}`)
  console.log(`already correct: ${unchanged}`)
  console.log(`no source data:  ${skippedEmpty}`)
  console.log(`failed:          ${failed.length}`)
  if (failed.length) console.table(failed)

  process.exit(failed.length ? 1 : 0)
}

try {
  await run()
} catch (err) {
  console.error(err)
  process.exit(1)
}
