'use client'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

const FILTER_PARAMS = [
  'category',
  'collection',
  'model',
  'movement',
  'material',
  'caseSize',
  'page',
  'limited',
]

export function ClearFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const active = FILTER_PARAMS.some((p) => p !== 'page' && searchParams.has(p))
  if (!active) return null

  const clear = () => {
    const params = new URLSearchParams(searchParams.toString())
    FILTER_PARAMS.forEach((p) => params.delete(p)) // keeps q and sort
    const qs = params.toString()
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  return (
    <Button variant="outline" onClick={clear}>
      <X className="h-3.5 w-3.5" />
      Clear filters
    </Button>
  )
}
