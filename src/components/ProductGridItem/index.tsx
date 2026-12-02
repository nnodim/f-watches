'use client'

import type { Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import { getEffectivePrice } from '@/lib/pricing'
import { cn } from '@/utilities/cn'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Eye, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import posthog from 'posthog-js'

type Props = {
  product: Partial<Product>
  /** Optional: open your quick-view modal instead of navigating */
  onQuickView?: (product: Partial<Product>) => void
  /** Optional: add to cart directly (only sensible for single-variant products) */
  onAddToCart?: (product: Partial<Product>) => void
}

const NEW_WINDOW_DAYS = 30

export const ProductGridItem: React.FC<Props> = ({ product, onQuickView, onAddToCart }) => {
  const { addItem, cart, isLoading } = useCart()
  const { gallery, title } = product
  const href = `/products/${product.slug}`

  // ---- tap-to-reveal (touch devices only) ----
  // ---- touch-to-reveal (touch devices only) ----
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(false)
  const justRevealed = useRef(false)

  // finger touches the card -> reveal immediately
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch' || active) return
    setActive(true)
    justRevealed.current = true
  }

  // the gesture turned into a scroll (browser cancels the pointer) -> undo the reveal
  const onPointerCancel = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch') return
    justRevealed.current = false
  }
  // the click that follows the revealing touch must not navigate; later taps do
  const onTap = (e: React.MouseEvent) => {
    if (justRevealed.current) {
      e.preventDefault()
      justRevealed.current = false
    }
  }

  // touching anywhere outside this card (including another card) closes it
  useEffect(() => {
    if (!active) return
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setActive(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [active])

  const variantDocs = product.variants?.docs ?? []
  const singleVariant =
    product.enableVariants &&
    product.variants?.totalDocs === 1 &&
    variantDocs.length === 1 &&
    typeof variantDocs[0] === 'object'
      ? variantDocs[0]
      : undefined
  const canAddDirectly = !product.enableVariants || Boolean(singleVariant)
  const variantID = singleVariant?.id
  const inventory = singleVariant?.inventory ?? product.inventory

  const existingCartItem = cart?.items?.find((item) => {
    const itemProductID = typeof item.product === 'object' ? item.product?.id : item.product
    const itemVariantID = typeof item.variant === 'object' ? item.variant?.id : item.variant

    return itemProductID === product.id && itemVariantID === variantID
  })
  const isOutOfStock =
    inventory === 0 ||
    (typeof inventory === 'number' &&
      existingCartItem !== undefined &&
      existingCartItem.quantity >= inventory)

  const addProductToCart = async () => {
    if (!product.id || !canAddDirectly || isOutOfStock || isLoading) return

    try {
      await addItem({ product: product.id, variant: variantID })
      toast.success('Item added to cart.')
      posthog.capture('product_added_to_cart', {
        product_id: product.id,
        product_name: product.title,
        variant_id: variantID,
        variant_title: singleVariant?.title,
      })
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to add item to cart.')
    }
  }

  // ---- price (unchanged logic) ----
  const variants = product.variants?.docs
  let price: number | null = null
  let compareAt: number | null = null

  if (variants && variants.length > 0) {
    const variant = variants[0]
    if (variant && typeof variant === 'object' && typeof variant.priceInNGN === 'number') {
      const effective = getEffectivePrice(variant as any, 'NGN')
      price = effective.price
      compareAt = effective.compareAt
    }
  } else if (product) {
    const effective = getEffectivePrice(product as any, 'NGN')
    price = effective.price
    compareAt = effective.compareAt
  }

  const image =
    gallery?.[0]?.image && typeof gallery[0]?.image !== 'string' ? gallery[0]?.image : false

  // small grey line above the title (first category, if populated)
  const firstCategory = product.brand
  const label =
    firstCategory && typeof firstCategory === 'object' ? (firstCategory as any).title : null

  // "NEW" if created in the last 30 days
  const isNew =
    !!product.createdAt &&
    Date.now() - new Date(product.createdAt).getTime() < NEW_WINDOW_DAYS * 864e5

  const onSale = typeof price === 'number' && typeof compareAt === 'number' && compareAt > price

  const priceNode =
    typeof price === 'number' ? (
      <span className="flex items-baseline gap-2">
        <Price amount={price} className={cn('font-bold', { 'text-red-500': onSale })} />
        {onSale && (
          <span className="text-xs font-normal line-through text-primary/40">
            <Price amount={compareAt!} as="span" />
          </span>
        )}
      </span>
    ) : null

  return (
    <article
      ref={ref}
      data-active={active}
      onPointerDown={onPointerDown}
      onPointerCancel={onPointerCancel}
      className="group relative flex h-full flex-col border-r border-b border-t border-foreground bg-background select-none [-webkit-touch-callout:none]"
    >
      {/* ---------- image area ---------- */}
      <Link
        href={href}
        onClick={onTap}
        className="relative block flex-1"
        aria-label={title ?? 'View product'}
      >
        <div className="relative aspect-3/4 w-full overflow-hidden">
          {image && (
            <Media
              className="absolute inset-0 p-8 md:p-12"
              imgClassName="h-full w-full object-contain transition duration-500 ease-out group-hover:scale-105 group-hover:blur-md group-hover:opacity-40 group-data-[active=true]:scale-105 group-data-[active=true]:blur-md group-data-[active=true]:opacity-40"
              resource={image}
              width={600}
              height={800}
            />
          )}

          {/* overlay: big title + price (hover on mouse, first tap on touch) */}
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-3 p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-data-[active=true]:opacity-100 md:p-12">
            {label && <span className="text-sm text-primary/70 md:text-lg">{label}</span>}
            <h3 className="text-lg font-bold leading-none tracking-tight text-primary md:text-2xl lg:text-4xl">
              {title}
            </h3>
            <div className="text-xl">{priceNode}</div>
          </div>
        </div>
      </Link>

      {/* ---------- NEW tab with crosshair lines ---------- */}
      {isNew && (
        <div className="pointer-events-none absolute top-0 right-0 flex h-8 w-14 md:h-14 md:w-20 items-center justify-center border-b border-l border-foreground">
          <span className="text-xs font-bold uppercase tracking-wide text-green-600">New</span>
          {/* lines overshooting the corner */}
          <span className="absolute -left-5 -bottom-px h-px w-5 bg-foreground" />
          <span className="absolute -bottom-5 -left-px h-5 w-px bg-foreground" />
        </div>
      )}

      {/* ---------- bottom bar ---------- */}
      <div className="relative h-20 border-t border-foreground">
        {/* default: label / title / price */}
        <Link
          href={href}
          tabIndex={-1}
          onClick={onTap}
          className="absolute inset-0 flex items-center justify-between gap-4 px-3 transition-opacity duration-200 group-hover:opacity-0 group-data-[active=true]:opacity-0 md:px-6"
        >
          <span className="min-w-0">
            {label && <span className="block truncate text-[10px] text-primary/60">{label}</span>}
            <span className="block truncate text-xs font-bold leading-tight text-primary md:text-lg">
              {title}
            </span>
          </span>
          <span className="block shrink-0 text-xs md:text-lg">{priceNode}</span>
        </Link>

        {/* actions: always visible on touch, hover-swap on mouse devices */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-2 opacity-0 transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-data-[active=true]:pointer-events-auto group-data-[active=true]:opacity-100">
          <ActionButton
            className="border-r border-foreground"
            href={href}
            onClick={onQuickView ? () => onQuickView(product) : undefined}
            icon={<Eye className="size-5" />}
            label="Quick view"
          />
          <ActionButton
            href={href}
            onClick={
              onAddToCart
                ? () => onAddToCart(product)
                : canAddDirectly
                  ? addProductToCart
                  : undefined
            }
            disabled={!onAddToCart && canAddDirectly && (!product.id || isOutOfStock || isLoading)}
            icon={<ShoppingCart className="size-5" />}
            label={canAddDirectly ? 'Add to cart' : 'Select options'}
          />
        </div>
      </div>
    </article>
  )
}

/** Renders a <button> when a handler is given, otherwise a link to the product page. */
const ActionButton: React.FC<{
  href: string
  label: string
  icon: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
}> = ({ href, label, icon, onClick, disabled, className }) => {
  const cls = cn(
    'flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wide text-primary transition-colors hover:bg-primary hover:text-background',
    className,
  )
  const content = (
    <>
      {icon}
      <span className="sr-only sm:not-sr-only hoverable:not-sr-only">{label}</span>
    </>
  )
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      disabled={disabled}
      className={cn(cls, disabled && 'cursor-not-allowed opacity-50')}
    >
      {content}
    </button>
  ) : (
    <Link href={href} aria-label={label} className={cls}>
      {content}
    </Link>
  )
}
