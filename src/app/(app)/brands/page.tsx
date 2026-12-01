import { Media } from '@/components/Media'
import configPromise from '@payload-config'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { getPayload } from 'payload'

export default async function CollectionsSection() {
  const payload = await getPayload({ config: configPromise })

  const categories = await payload.find({
    collection: 'categories',
    sort: 'title',
    depth: 1,
    limit: 100,
    pagination: false,
  })

  if (!categories.docs.length) return null

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <section className="bg-background">
      {/* ---------- heading ---------- */}
      <div className="container flex items-end justify-between gap-6 py-12 md:py-20">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-primary/50">
            {pad(categories.docs.length)} collections
          </p>
          <h2 className="text-5xl font-bold uppercase leading-none tracking-tight md:text-7xl">
            Collections
          </h2>
        </div>
        <Link
          href="/shop/all"
          className="hidden shrink-0 items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] underline-offset-4 hover:underline sm:flex"
        >
          Shop all <ArrowUpRight className="size-4" />
        </Link>
      </div>

      {/* ---------- grid: shared 1px lines between cells ---------- */}
      <div className="grid grid-cols-1 border-t border-l border-foreground sm:grid-cols-2 lg:grid-cols-3">
        {categories.docs.map((category, i) => {
          const first = category.gallery?.[0]
          const image = first && typeof first === 'object' ? first : null

          return (
            <Link
              key={category.id}
              href={`/shop/${category.slug}`}
              className="group relative flex flex-col border-r border-b border-foreground bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
            >
              {/* image */}
              <div className="relative aspect-4/5 overflow-hidden bg-muted">
                {image && (
                  <Media
                    fill
                    resource={image as never}
                    className="absolute inset-0 bg-background"
                    imgClassName="object-cover transition duration-1000 ease-out group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/40 to-transparent" />
                <span className="absolute left-4 top-4 font-mono text-xs tracking-[0.2em] text-white md:left-6 md:top-6">
                  {pad(i + 1)}
                </span>
              </div>

              {/* footer bar: inverts on hover */}
              <div className="flex items-center justify-between gap-4 border-t border-foreground px-4 py-5 transition-colors duration-300 group-hover:bg-foreground group-hover:text-background md:px-6 md:py-6">
                <h3 className="text-xl font-bold uppercase tracking-tight md:text-2xl">
                  {category.title}
                </h3>
                <ArrowUpRight className="size-6 shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
