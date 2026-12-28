/**
 * Espaces insécables du français : sans elles, une ligne commençait par « : » et un guillemet
 * restait seul. L'admin enregistre des espaces ordinaires ; elles sont remplacées à l'affichage.
 */
export const espacesFrancaises = (texte: string): string =>
  texte.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')

/** Citation entre guillemets, que l'admin les ait écrits ou non. */
export const entreGuillemets = (texte: string): string =>
  /^«/.test(texte) ? espacesFrancaises(texte) : `«\u00a0${espacesFrancaises(texte)}\u00a0»`
