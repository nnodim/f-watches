'use client'

import { gsap, motionOK, useGSAP } from '@/lib/gsap'
import { cn } from '@/utilities/cn'
import { Loader2, Search as SearchIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { Skeleton } from '../ui/skeleton'
import type { MenuBrand } from './types'

type Suggest = {
  products?: { id: string | number; title: string; slug: string; image: string | null }[]
  collections?: { title: string; slug: string }[]
  models?: { title: string; slug: string }[]
  brands?: { id: string | number; title: string; slug: string }[]
  posts?: { title: string; slug: string }[]
}

type Props = {
  brands: MenuBrand[]
  onClose: () => void
}

function SuggestSkeleton() {
  return (
    <div
      className="grid gap-8 md:grid-cols-[14rem_1fr]"
      aria-busy="true"
      aria-label="Loading suggestions"
    >
      {/* Shortcuts column */}
      <div className="hidden space-y-6 md:block">
        {[3, 2].map((rows, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="h-3 w-16" />
            {Array.from({ length: rows }).map((_, j) => (
              <Skeleton key={j} className="h-4 w-4/5" />
            ))}
          </div>
        ))}
      </div>

      {/* Products column */}
      <div className="space-y-3">
        <Skeleton className="h-3 w-16" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 py-2">
            <Skeleton className="size-14 shrink-0" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function SearchPanel({ brands, onClose }: Props) {
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState('')
  const [data, setData] = useState<Suggest | null>(null)
  const [loading, setLoading] = useState(false)

  const q = value.trim()

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useGSAP(
    () =>
      motionOK(() => {
        const el = ref.current
        if (!el) return
        gsap.fromTo(
          el,
          { clipPath: 'inset(0 0 100% 0)' },
          {
            clipPath: 'inset(0 0 0% 0)',
            duration: 0.45,
            ease: 'power3.out',
            clearProps: 'clipPath',
          },
        )
      }),
    { scope: ref },
  )

  // Debounced, cancellable fetch
  useEffect(() => {
    if (q.length < 2) {
      setData(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(q)}`, {
          signal: ctrl.signal,
        })
        setData(await res.json())
        setLoading(false)
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setLoading(false)
      }
    }, 200)
    return () => {
      clearTimeout(t)
      ctrl.abort()
    }
  }, [q])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!q) return
    onClose()
    router.push(`/shop/search?q=${encodeURIComponent(q)}`)
  }

  const hasResults =
    !!data &&
    !!(
      data.products?.length ||
      data.collections?.length ||
      data.models?.length ||
      data.brands?.length ||
      data.posts?.length
    )

  const row = 'block px-1 py-2 text-sm uppercase tracking-wide transition-opacity hover:opacity-50'
  const label = 'mb-2 font-mono text-xs uppercase text-primary/40'

  return (
    <div
      ref={ref}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) onClose()
      }}
      className="absolute inset-x-0 top-full border-t bg-background text-foreground shadow-xl"
    >
      <div className="container py-8">
        <form onSubmit={submit} className="relative mx-auto max-w-3xl">
          {loading ? (
            <Loader2
              className="pointer-events-none absolute left-0 top-1/2 size-5 -translate-y-1/2 animate-spin opacity-50"
              strokeWidth={1.5}
            />
          ) : (
            <SearchIcon
              className="pointer-events-none absolute left-0 top-1/2 size-5 -translate-y-1/2 opacity-50"
              strokeWidth={1.5}
            />
          )}
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
            name="search"
            type="text"
            placeholder="Search watches, models, brands..."
            className="w-full border-0 border-b border-foreground bg-transparent py-3 pl-9 pr-4 text-lg font-light outline-none placeholder:text-neutral-500 focus:border-0! focus:ring-0! focus:outline-0!"
          />
        </form>

        <div
          data-lenis-prevent
          className="mx-auto mt-8 max-h-[55vh] max-w-3xl overflow-y-auto pr-2"
        >
          {/* Empty state: quick brand links */}
          {q.length < 2 && brands.length > 0 && (
            <div>
              <p className={label}>Shop by brand</p>
              <div className="flex flex-wrap gap-2">
                {brands.slice(0, 12).map((b) => (
                  <Link
                    key={b.id}
                    href={`/shop/${b.slug}`}
                    className="border px-3 py-1.5 text-xs uppercase tracking-widest transition-colors hover:bg-foreground hover:text-background"
                  >
                    {b.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {q.length >= 2 && !hasResults && !loading && (
            <p className="text-sm text-neutral-500">
              No suggestions for &quot;{q}&quot;. Press Enter to search everything.
            </p>
          )}

          {loading && !data && q.length >= 2 && <SuggestSkeleton />}

          {hasResults && (
            <div
              className={cn(
                'grid gap-8 transition-opacity duration-200 md:grid-cols-[14rem_1fr]',
                loading && 'opacity-40',
              )}
            >
              {/* Shortcuts */}
              <div className="space-y-6">
                {!!data?.brands?.length && (
                  <div>
                    <p className={label}>Brands</p>
                    {data.brands.map((b) => (
                      <Link key={b.id} href={`/shop/${b.slug}`} className={row}>
                        {b.title}
                      </Link>
                    ))}
                  </div>
                )}
                {!!data?.collections?.length && (
                  <div>
                    <p className={label}>Collections</p>
                    {data.collections.map((c) => (
                      <Link key={c.slug} href={`/shop/all?collection=${c.slug}`} className={row}>
                        {c.title}
                      </Link>
                    ))}
                  </div>
                )}
                {!!data?.models?.length && (
                  <div>
                    <p className={label}>Models</p>
                    {data.models.map((m) => (
                      <Link key={m.slug} href={`/shop/all?model=${m.slug}`} className={row}>
                        {m.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Products + articles */}
              <div className="space-y-6">
                {!!data?.products?.length && (
                  <div>
                    <p className={label}>Watches</p>
                    {data.products.map((p) => (
                      <Link
                        key={p.id}
                        href={`/products/${p.slug}`} // adjust to your product route
                        className="flex items-center gap-4 py-2 transition-opacity hover:opacity-60"
                      >
                        <div className="size-14 shrink-0 bg-muted">
                          {p.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.image} alt="" className="size-full object-cover" />
                          )}
                        </div>
                        <span className="text-sm">{p.title}</span>
                      </Link>
                    ))}
                  </div>
                )}

                {!!data?.posts?.length && (
                  <div>
                    <p className={label}>From the journal</p>
                    {data.posts.map((p) => (
                      <Link key={p.slug} href={`/posts/${p.slug}`} className={row}>
                        {p.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {q.length >= 2 && (
            <Link
              href={`/shop/search?q=${encodeURIComponent(q)}`}
              className="mt-8 inline-block text-xs font-bold uppercase tracking-[0.2em] underline-offset-4 hover:underline"
            >
              See all results for &quot;{q}&quot; →
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
