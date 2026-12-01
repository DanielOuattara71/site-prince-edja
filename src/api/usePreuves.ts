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

/** Preuves éditoriales : presse, distinctions, parcours et univers, rafraîchies en silence. */
export function usePreuves() {
  const presse = useFamilleApi<PressePublique[]>('presse')
  const jalons = useFamilleApi<JalonPublic[]>('jalons')
  const distinctions = useFamilleApi<DistinctionPublique[]>('distinctions')
  const univers = useFamilleApi<UniversPublic[]>('univers')

  return {
    PRESS: presse.actif ? assemblerPresse(presse.actif, []) : PRESS,
    MILESTONES: jalons.actif ? assemblerJalons(jalons.actif, []) : MILESTONES,
    DISTINCTIONS: distinctions.actif
      ? assemblerDistinctions(distinctions.actif, [])
      : DISTINCTIONS,
    UNIVERS: univers.actif ? assemblerUnivers(univers.actif, []) : UNIVERS,
    recharger: () => Promise.all([presse.recharger(), jalons.recharger(), distinctions.recharger(), univers.recharger()]),
  }
}
