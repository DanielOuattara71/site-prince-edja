import config from '../../site.config.json'

/**
 * Adresse publique du site, sans barre finale. `site.config.json` est le **seul** endroit où la
 * changer : adresses canoniques, partages, sitemap, `robots.txt` et chemin de base en découlent.
 */
export const ORIGINE_SITE = config.origine.replace(/\/+$/, '')
