import type { CollectionBeforeChangeHook } from 'payload'

const idOf = (v: any) => (v && typeof v === 'object' ? v.id : v)

const variants = (s: string) => {
  const t = s.toLowerCase()
  return [t, t.replace(/[-_]/g, ' '), t.replace(/[^a-z0-9]/g, '')]
}

export const buildSearchKeywords: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
}) => {
  const src = { ...originalDoc, ...data }
  const get = async (collection: any, v: any) =>
    v
      ? (
          await req.payload.findByID({
            collection,
            id: idOf(v),
            depth: 0,
            req,
            disableErrors: true,
          })
        )?.title
      : undefined

  const parts = [
    src.title,
    src.model,
    await get('categories', src.brand),
    await get('watchCollections', src.watchCollection),
    await get('watchModels', src.watchModel),
  ].filter(Boolean) as string[]

  src.searchKeywords = Array.from(new Set(variants(parts.join(' ')))).join(' ')
  return src
}
