/**
 * Garde ce que le visiteur fait trop tôt.
 *
 * La page arrive dessinée par le serveur, mais elle ne répond qu'une fois son code chargé. D'ici
 * là, un clic sur un bouton était perdu et un texte saisi était effacé. Ils sont gardés ici, puis
 * rendus dès que l'application annonce la zone prête (`src/lib/clics-precoces.ts`). Les liens
 * marchent sans code : on n'y touche pas. Rien n'est enregistré ni envoyé. Fichier à part, car la
 * politique de sécurité refuse les scripts en ligne.
 */
;(() => {
  const clics = new Map()
  const saisies = new Map()
  const pretes = new Set()
  const zoneDe = (element) => (element.closest('#contenu') ? 'page' : 'cadre')
  const pause = () => new Promise((suite) => setTimeout(suite))

  const garderClic = (evenement) => {
    const cible = evenement.target
    const bouton = cible instanceof Element ? cible.closest('#root button') : null
    if (!bouton || pretes.has(zoneDe(bouton))) return
    evenement.preventDefault()
    evenement.stopImmediatePropagation()
    bouton.setAttribute('data-attente', '')
    // Plusieurs appuis sur le même bouton comptent pour un : le visiteur insiste, rien de plus.
    clics.set(bouton, zoneDe(bouton))
  }

  const garderSaisie = (evenement) => {
    const champ = evenement.target
    if (!(champ instanceof Element) || !champ.matches('#root :is(input, textarea, select)')) return
    if (pretes.has(zoneDe(champ))) return
    saisies.set(champ, /^(checkbox|radio)$/.test(champ.type) ? champ.checked : champ.value)
  }

  /**
   * Le texte est souvent encore affiché, mais React ne le connaît pas et l'efface au premier
   * rafraîchissement. Il ne signale qu'un changement : on repasse donc par une autre valeur.
   */
  const rendreSaisie = (champ, valeur) => {
    if (typeof valeur === 'boolean') {
      if (champ.type === 'radio' && !valeur) return
      champ.checked = !valeur
      champ.click()
      return
    }
    champ.value = ''
    // Par le prototype, comme une vraie frappe : React compare avec la valeur qu'il a retenue.
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(champ), 'value').set.call(champ, valeur)
    for (const nom of ['input', 'change']) champ.dispatchEvent(new Event(nom, { bubbles: true }))
  }

  const rendre = async (evenement) => {
    const zone = evenement.detail
    if (pretes.has(zone)) return
    // Après les effets de démarrage des composants.
    await pause()
    pretes.add(zone)
    if (pretes.size === 2) {
      document.removeEventListener('click', garderClic, true)
      document.removeEventListener('input', garderSaisie, true)
    }
    for (const [champ, valeur] of [...saisies]) {
      if (zoneDe(champ) !== zone) continue
      saisies.delete(champ)
      if (champ.isConnected) rendreSaisie(champ, valeur)
    }
    for (const [bouton, sienne] of [...clics]) {
      if (sienne !== zone) continue
      // Un geste à la fois : le suivant doit voir l'effet du précédent.
      await pause()
      clics.delete(bouton)
      bouton.removeAttribute('data-attente')
      if (bouton.isConnected) bouton.click()
    }
  }

  document.addEventListener('click', garderClic, true)
  document.addEventListener('input', garderSaisie, true)
  document.addEventListener('pe:pret', rendre)
})()
