import { Grid } from '@/components/Grid'
import React from 'react'

const skeleton = 'animate-pulse bg-neutral-100 dark:bg-neutral-900'

export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading shop"
      className="container mt-8 flex flex-col items-start justify-between gap-8 md:flex-row md:gap-10"
    >
      <div className="flex w-full items-center gap-4 md:hidden">
        <div className={`h-10 w-36 border border-neutral-200 dark:border-neutral-800 ${skeleton}`} />
      </div>

      <div className="hidden w-full flex-none flex-col gap-4 md:flex md:basis-1/5 md:gap-8">
        <div className={`h-10 w-32 border border-neutral-200 dark:border-neutral-800 ${skeleton}`} />
        {Array.from({ length: 6 }, (_, index) => (
          <div
            className="flex h-12 items-center border-b border-neutral-200 dark:border-neutral-800"
            key={index}
          >
            <div className={`h-4 w-28 rounded-sm ${skeleton}`} />
          </div>
        ))}
      </div>

      <div className="min-h-screen w-full">
        <Grid className="grid-cols-2 gap-0! border-l border-foreground lg:grid-cols-3">
          {Array.from({ length: 12 }, (_, index) => (
            <div className="flex flex-col border-r border-b border-foreground" key={index}>
              <div className={`aspect-3/4 w-full ${skeleton}`} />
              <div className="flex items-center justify-between gap-4 px-3 py-3 md:px-6">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className={`h-3 w-1/3 rounded-sm ${skeleton}`} />
                  <div className={`h-4 w-3/4 rounded-sm ${skeleton}`} />
                </div>
                <div className={`h-4 w-16 shrink-0 rounded-sm ${skeleton}`} />
              </div>
              <div className="grid h-11 grid-cols-2 border-t border-foreground md:hidden">
                <div className={`border-r border-foreground ${skeleton}`} />
                <div className={skeleton} />
              </div>
            </div>
          ))}
        </Grid>
      </div>
    </div>
  )
}
