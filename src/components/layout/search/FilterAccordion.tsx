import { Accordion, AccordionItem } from '@/components/ui/accordion'
import { caseMaterialOptions, caseSizeRanges, movementOptions, sorting } from '@/lib/constants'
import { BrandFacet, CollectionFacet, ModelFacet } from './DynamicFacets'
import { StaticFacet } from './FacetSection'
import { FilterList } from './filter'

export function FilterAccordion({
  facetBrandIds,
  collectionSlugs,
}: {
  defaultValue?: string
  facetBrandIds: string[]
  collectionSlugs: string[]
}) {
  return (
    <Accordion type="multiple" defaultValue={['brand', 'collection', 'model']}>
      <BrandFacet />
      <CollectionFacet brandIds={facetBrandIds} />
      <ModelFacet brandIds={facetBrandIds} collectionSlugs={collectionSlugs} />

      <StaticFacet value="movement" title="Movement" param="movement" options={movementOptions} />
      <StaticFacet
        value="material"
        title="Case material"
        param="material"
        options={caseMaterialOptions}
      />
      <StaticFacet
        value="size"
        title="Case size"
        param="caseSize"
        options={caseSizeRanges.map((r) => ({ label: r.label, value: r.label }))}
      />

      <AccordionItem value="sort">
        <FilterList list={sorting} title="Sort by" />
      </AccordionItem>
    </Accordion>
  )
}
