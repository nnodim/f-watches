import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'

import { Reveal } from '@/components/motion/Reveal'
import type { Post, PostsBentoBlock as PostsBentoBlockProps } from '@/payload-types'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { BentoGrid, type BentoPost } from './client'

export const PostsBentoBlock: React.FC<PostsBentoBlockProps> = async ({
  heading,
  populateBy,
  categories,
  limit,
  selectedPosts,
}) => {
  const payload = await getPayload({ config: configPromise })
  let docs: Post[] = []

  if (populateBy === 'selection' && selectedPosts?.length) {
    const ids = selectedPosts.map((p) => (typeof p === 'object' ? p.id : p))
    const res = await payload.find({
      collection: 'posts',
      depth: 1,
      limit: 8,
      pagination: false,
      where: { id: { in: ids } },
    })
    docs = ids.map((id) => res.docs.find((d) => d.id === id)).filter(Boolean) as Post[]
  } else {
    const catIds = categories?.map((c) => (typeof c === 'object' ? c.id : c))
    const res = await payload.find({
      collection: 'posts',
      depth: 1,
      limit: Math.min(limit || 8, 8),
      pagination: false,
      sort: '-publishedAt',
      where: catIds?.length ? { categories: { in: catIds } } : undefined,
    })
    docs = res.docs
  }

  const posts: BentoPost[] = docs
    .map((p) => {
      const image = p.heroImage ?? p.meta?.image
      const cat = p.categories?.[0]
      return {
        id: p.id,
        slug: p.slug as string,
        title: p.title,
        category: cat && typeof cat === 'object' ? (cat.title ?? null) : null,
        date: p.publishedAt ?? null,
        image: image && typeof image === 'object' ? image : null,
      }
    })
    .filter((p) => p.slug)

  if (!posts.length) return null

  return (
    <section className="md:py-16">
      {heading && (
        <div className="px-4">
          <div className="flex items-end justify-between gap-6 pb-6 md:pb-8">
            <Reveal>
              <h2 className="max-w-2xl text-3xl font-light leading-tight tracking-tight md:text-5xl">
                {heading}
              </h2>
            </Reveal>

            <Reveal delay={0.15} className="shrink-0">
              <Link
                href="/posts"
                className="group inline-flex items-center gap-2 pb-1 text-xs uppercase tracking-widest transition-colors hover:text-neutral-500 md:text-sm"
              >
                <span className="border-b border-transparent transition-colors group-hover:border-current">
                  View all
                </span>
                <ArrowUpRight className="size-4 stroke-[1.5] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>
        </div>
      )}
      <BentoGrid posts={posts} />
    </section>
  )
}
