import {
  DISTINCTIONS,
  MILESTONES,
  PRESS,
  UNIVERS,
  assemblerDistinctions,
  assemblerJalons,
  assemblerPresse,
  assemblerUnivers,
} from '@/acces/preuves'
import { useFamilleApi } from '@/api/useFamilleApi'
import type {
  DistinctionPublique,
  JalonPublic,
  PressePublique,
  UniversPublic,
} from '@/acces/adaptateurs'

/** Preuves éditoriales :presse, distinctions, parcours et univers, rafraîchies en silence. */
export function usePreuves() {
  const presse = useFamilleApi<PressePublique[]>('presse')
  const jalons = useFamilleApi<JalonPublic[]>('jalons')
  const distinctions = useFamilleApi<DistinctionPublique[]>('distinctions')
  const univers = useFamilleApi<UniversPublic[]>('univers')

  return {
    PRESS: presse.fr ? assemblerPresse(presse.fr, presse.en ?? []) : PRESS,
    MILESTONES: jalons.fr ? assemblerJalons(jalons.fr, jalons.en ?? []) : MILESTONES,
    DISTINCTIONS: distinctions.fr
      ? assemblerDistinctions(distinctions.fr, distinctions.en ?? [])
      : DISTINCTIONS,
    UNIVERS: univers.fr ? assemblerUnivers(univers.fr, univers.en ?? []) : UNIVERS,
    recharger: () => Promise.all([presse.recharger(), jalons.recharger(), distinctions.recharger(), univers.recharger()]),
  }
}
