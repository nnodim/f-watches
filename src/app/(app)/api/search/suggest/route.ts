// app/api/search/suggest/route.ts
import configPromise from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') ?? '').trim()
  if (q.length < 2) return NextResponse.json({})

  const squashed = q.toLowerCase().replace(/[^a-z0-9]/g, '')
  const title = { or: [{ title: { like: q } }, { title: { like: squashed } }] }
  const payload = await getPayload({ config: configPromise })

  const [products, collections, models, brands] = await Promise.all([
    payload.find({
      collection: 'products',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { inventory: { greater_than: 0 } },
          {
            or: [
              { searchKeywords: { like: q } },
              { searchKeywords: { like: squashed } },
              { title: { like: q } },
              { title: { like: squashed } },
            ],
          },
        ],
      },
      limit: 5,
      depth: 1,
    }),
    payload.find({ collection: 'watchCollections', where: title, limit: 3, depth: 0 }),
    payload.find({ collection: 'watchModels', where: title, limit: 3, depth: 0 }),
    payload.find({ collection: 'categories', where: title, limit: 3, depth: 0 }),
  ])

  return NextResponse.json({
    products: products.docs.map((p) => {
      const img = p.gallery?.[0]?.image
      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        image: img && typeof img === 'object' ? img.url : null,
        price: p.priceInNGN,
        brand: p.brand,
      }
    }),
    collections: collections.docs.map((c) => ({ title: c.title, slug: c.slug })),
    models: models.docs.map((m) => ({ title: m.title, slug: m.slug })),
    brands: brands.docs.map((b) => ({ id: b.id, title: b.title, slug: b.slug })),
  })
}
