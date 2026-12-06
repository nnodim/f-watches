import type { CollectionBeforeChangeHook } from 'payload'

const idOf = (v: any) => (v && typeof v === 'object' ? v.id : v)

const variants = (s: string) => {
  const t = s.toLowerCase()
  return [t, t.replace(/[-_]/g, ' '), t.replace(/[^a-z0-9]/g, '')]
}

export const buildSearchKeywords: CollectionBeforeChangeHook = async ({ data, req }) => {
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
    data.title,
    data.model,
    await get('categories', data.brand),
    await get('watchCollections', data.watchCollection),
    await get('watchModels', data.watchModel),
  ].filter(Boolean) as string[]

  data.searchKeywords = Array.from(new Set(variants(parts.join(' ')))).join(' ')
  return data
}
