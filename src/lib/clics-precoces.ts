/** `cadre` : en-tête, pied de page, boutons flottants. `page` : le contenu (`#contenu`). */
type Zone = 'cadre' | 'page'

/** Dit à `public/clics.js` que les boutons de cette zone répondent : il rejoue les clics gardés. */
export function annoncerPret(zone: Zone) {
  document.dispatchEvent(new CustomEvent('pe:pret', { detail: zone }))
}
