import { useMemo } from 'react'
import { useLangue } from '@/i18n/contexteLangue'
import { useCatalogue } from '@/api/useCatalogue'
import { construireIndex } from '@/lib/recherche'

/** Index de recherche reconstruit quand le catalogue live ou la langue changent. */
export function useIndexRecherche() {
  const { langue } = useLangue()
  const { BIJOUX } = useCatalogue()
  return useMemo(() => construireIndex(BIJOUX, langue), [BIJOUX, langue])
}
