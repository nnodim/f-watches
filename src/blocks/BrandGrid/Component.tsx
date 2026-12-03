import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import { ClipReveal } from '@/components/motion/ClipReveal'
import { Parallax } from '@/components/motion/Parallax'
import { Reveal } from '@/components/motion/Reveal'
import type { BrandGridBlock as Props } from '@/payload-types'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

export const BrandGridBlock: React.FC<Props> = ({ heading, brands }) => {
  if (!brands?.length) return null

  return (
    <section className="px-4 sm:px-0 sm:container md:py-24">
      {heading && (
        <div>
          <div className="flex items-end justify-between gap-6 pb-6 md:pb-8">
            <Reveal>
              <h2 className="max-w-2xl text-3xl font-light leading-tight tracking-tight md:text-5xl">
                {heading}
              </h2>
            </Reveal>

            <Reveal delay={0.15} className="shrink-0">
              <Link
                href="/brands"
                className="group inline-flex items-center gap-2 pb-1 text-xs uppercase tracking-widest transition-colors hover:text-neutral-500 md:text-sm"
              >
                <span className="border-b border-transparent transition-colors group-hover:border-current">
                  View all
                </span>
                <ArrowUpRight
                 className="size-4 stroke-[1.5] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>
        </div>
      )}
      <div className="grid gap-10 md:grid-cols-2">
        {brands.map((brand, i) => (
          <article key={brand.id ?? i} className="relative flex flex-col gap-5">
            <ClipReveal mode="up" className="aspect-16/11 group">
              <Parallax className="absolute inset-0">
                <Media
                  fill
                  resource={brand.image}
                  imgClassName="object-cover transition duration-700 group-hover:scale-105"
                />
              </Parallax>
            </ClipReveal>
            <Reveal className="flex flex-col gap-3">
              <h3 className="text-3xl font-light tracking-tight">{brand.name}</h3>
              {brand.description && (
                <p className="max-w-md leading-relaxed text-muted-foreground">
                  {brand.description}
                </p>
              )}
              <CMSLink
                {...brand.link}
                appearance="inline"
                className="w-fit border-b border-primary pb-1 text-xs uppercase tracking-[0.2em] after:absolute after:inset-0 after:content-['']"
              />
            </Reveal>
          </article>
        ))}
      </div>
    </section>
  )
}
