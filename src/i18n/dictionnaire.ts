export type Langue = 'fr' | 'en'

/**
 * Dictionnaire du chrome et de la navigation.
 *
 * Périmètre assumé : les libellés d'interface et de navigation. Le contenu éditorial
 * reste en français et n'est pas traduit. Il n'a pas de pendant anglais à ce jour, et
 * inventer une traduction serait inventer un fait. La forme reste ouverte : le jour où
 * le contenu est traduit, il entre dans ce même dictionnaire.
 *
 * Strings uniquement, aucune fonction : les accords de nombre et les compositions se
 * font par `t()` + `avecPluriel()`, plutôt que par des valeurs appelables dont le type
 * se dégrade en union à l'indexation.
 */
export const DICTIONNAIRE = {
  fr: {
    'nav.etiquette': 'Navigation principale',
    'nav.ouvrirMenu': 'Ouvrir le menu',
    'nav.fermerMenu': 'Fermer le menu',
    'nav.groupePrince': 'Prince Edja · parcourir',
    'nav.ouvrirGroupe': 'Afficher les sous-rubriques',
    'nav.fermerGroupe': 'Masquer les sous-rubriques',

    // Formulaires : option neutre d'un select requis. Sans elle, la première valeur est
    // déjà sélectionnée et `required` ne peut jamais échouer.
    'form.choisir': 'Choisissez…',

    'recherche.declencheur': 'Rechercher',
    'recherche.ouvrir': 'Ouvrir la recherche',
    'recherche.fermer': 'Fermer la recherche',
    'recherche.titre': 'Rechercher',
    'recherche.champ': 'Rechercher un article, un film, une destination, un objet',
    'recherche.vide': 'Tapez quelques lettres. Les résultats sont groupés par type.',
    'recherche.aucunResultat': 'Aucun résultat. Essayez un lieu, un thème ou un titre.',
    'recherche.indication': 'Utilisez les flèches pour naviguer, Entrée pour ouvrir.',
    'recherche.aVenir': 'à venir',
    'recherche.resultatUn': 'résultat',
    'recherche.resultatsPlusieurs': 'résultats',

    'type.article': 'Articles',
    'type.film': 'Films & épisodes',
    'type.destination': 'Destinations',
    'type.objet': 'Objets',

    'fil.etiquette': "Fil d'Ariane",
    'fil.pageCourante': 'Page courante',

    'langue.etiquette': 'Choisir la langue',
    'langue.courante': 'Langue courante',
    'langue.changerPrefixe': 'Passer en',

    'cta.travailler': 'Travailler avec Prince',
    'hero.ctaHistoire': 'Découvrir mon histoire',
    'hero.ctaTravailler': 'Travailler avec moi',

    'mascotte.surTitre': 'Mon univers, mon aventure',
    'mascotte.cta': 'Découvrir mon univers',

    'preuves.etiquette': 'Chiffres clés',
    'mentions.etiquette': 'Mentions',
    'preuves.aFournir': 'À fournir',

    'alaune.article': 'Dernier article',
    'alaune.film': 'Dernier film',

    'collab.logoAFournir': 'Logo à fournir',
    'collab.nomAFournir': 'Nom à fournir',

    'newsletter.titre': 'La lettre du griot',
    'newsletter.titreLongue': 'Recevoir la lettre',
    'newsletter.prenom': 'Prénom',
    'newsletter.email': 'Email',
    'newsletter.pays': 'Pays',
    'newsletter.consentement': 'J’accepte de recevoir la lettre.',
    'newsletter.consentementRequis': 'Cette case est obligatoire pour recevoir la lettre.',
    'newsletter.fermer': 'Fermer la fenêtre',
    'newsletter.cta': 'Je m’inscris',
    'newsletter.confirme':
      'Inscription enregistrée. L’e-mail de confirmation vous suivra dès que le service d’envoi sera prêt.',
    'newsletter.metaPreferences': 'Choisissez ce que vous voulez recevoir de la lettre du griot.',
    'newsletter.metaDesinscription': 'Se désinscrire de la lettre du griot.',
    'newsletter.confirmeCompact':
      'Inscription enregistrée. L’e-mail de confirmation vous suivra dès que le service d’envoi sera prêt.',
    'newsletter.dejaInscrit': 'Cette adresse est déjà inscrite à la lettre du griot.',
    'newsletter.emailInvalide': 'Saisissez une adresse e-mail valide.',
    'newsletter.inscriptionEchoue':
      'L’inscription n’a pas abouti. Réessayez dans un instant ou écrivez à l’adresse de contact directement.',
    'newsletter.retourAccueil': 'Retour à l’accueil',
    'newsletter.pageTitre': 'La lettre du griot',
    'newsletter.preferences': 'Préférences',
    'newsletter.desinscription': 'Me désinscrire',
    'newsletter.verification': 'Vérification en cours…',
    'newsletter.confirmationOk': 'Votre adresse est confirmée. Bienvenue dans la lettre du griot.',
    'newsletter.desinscriptionOk':
      'Vous êtes désinscrit de la lettre. Vous ne recevrez plus nos e-mails.',
    'newsletter.lienInvalide':
      'Ce lien n’est plus valable ou n’a pas été trouvé. Vérifiez le lien reçu par e-mail, ou écrivez à l’adresse de contact.',
    'newsletter.lienConfirmationRequis':
      'Le lien de confirmation se trouve dans l’e-mail de confirmation de la lettre.',
    'newsletter.lienDesinscriptionRequis':
      'Le lien de désinscription se trouve en bas de chaque e-mail de la lettre, sur une seule ligne.',

    'b2b.succes': 'Demande envoyée. La maison répond sous 48 heures ouvrées.',
    'b2b.choisirType': 'Choisissez le type de collaboration',
    'histoires.aLaUne': 'Projet à la une',
    'histoires.chapo':
      'Films, séries, archives et mémoires : la plateforme documentaire de Prince Edja.',
    'histoires.festivals': 'Festivals, prix et diffusions',
    'journal.aucunArticle': 'Aucun article dans cette catégorie pour l’instant.',
    'journal.minLecture': 'min de lecture',

    'achat.bientot': 'Achat bientôt disponible',
    'achat.panierBientot': 'Panier bientôt disponible',
    'achat.indisponible': 'La vente en ligne arrive. En attendant, ajoutez les pièces qui vous intéressent à votre sélection : la maison vous répondra avec les disponibilités et les prix.',

    'boutique.photoAVenir': 'Photo à venir',
    'demande.titre': 'Votre demande',
    'demande.fermer': 'Fermer la demande',
    'demande.vide': 'Aucune pièce sélectionnée pour l’instant.',
    'demande.surDemande': 'Sur demande',
    'demande.retirer': 'Retirer',
    'demande.envoyer': 'Envoyer la demande',
    'demande.nom': 'Votre nom',
    'demande.email': 'Votre e-mail',
    'demande.message': 'Un mot pour la maison (facultatif)',
    'demande.envoyee':
      'Votre demande est bien envoyée. La maison revient vers vous avec les disponibilités et les délais.',
    'demande.messagerie':
      'Votre client de messagerie vient de s’ouvrir avec la sélection. La maison répond avec les disponibilités et les délais.',
    'demande.echec':
      'L’envoi a échoué. Réessayez dans un instant, ou écrivez directement à la maison.',
    'demande.explication':
      'La collection se vend sur demande : aucun paiement n’a lieu sur ce site. Les prix validés apparaîtront ici le jour où la maison les communiquera.',
    'demande.vider': 'Vider la sélection',
    'demande.declencheur': 'Voir ma sélection',

    'carte.ajouter': 'Ajouter à ma demande',

    'catalogue.titre': 'Catalogue de la collection',
    'catalogue.recherche': 'Rechercher une pièce',
    'catalogue.categorie': 'Catégorie',
    'catalogue.toutesCategories': 'Toutes les catégories',
    'catalogue.aucunResultat': 'Aucune pièce ne correspond à cette recherche.',
    'catalogue.reinitialiser': 'Tout afficher',
    'catalogue.selectionActive': 'Votre sélection contient des pièces.',
    'catalogue.type': 'Type',
    'catalogue.tousTypes': 'Tous les produits',
    'catalogue.bijoux': 'Bijoux',
    'catalogue.livres': 'Livres',
    'catalogue.tri': 'Trier par',
    'catalogue.tri.nouveautes': 'Nouveautés',
    'catalogue.tri.nom': 'Nom A→Z',
    'catalogue.tri.prix-croissant': 'Prix croissant',
    'catalogue.tri.prix-decroissant': 'Prix décroissant',
    'catalogue.disponibles': 'Disponibles seulement',
    'catalogue.createur': 'Créateur',
    'catalogue.tousCreateurs': 'Tous les créateurs',
    'catalogue.produit': 'produit',
    'catalogue.produits': 'produits',
    'catalogue.aucunProduit': 'Aucun produit ne correspond à ces filtres.',
    'catalogue.effacer': 'Effacer les filtres',
    'catalogue.liste': 'Produits',
    'pagination.precedent': 'Précédent',
    'pagination.suivant': 'Suivant',
    'pagination.page': 'Page',
    'pagination.sur': 'sur',
    'boutique.page': 'Edja Shop — page',
    'b2b.erreur': 'L’envoi a échoué. Écrivez directement à contact@ohenetour.com.',
    'formulaire.ferme':
      'Votre message part depuis votre messagerie : le bouton prépare un e-mail adressé à',
    'formulaire.preparer': 'Préparer l’e-mail',
    'formulaire.messagerie':
      'Votre messagerie s’ouvre avec le message prêt à partir. Rien ne s’est ouvert ? Écrivez à',

    'curseur.voir': 'Voir',

    'legal.aFournir': 'En cours de rédaction',
    'legal.aFournirTexte':
      "Le texte de cette page est en cours de rédaction et sera publié après validation. Il couvrira les points ci-dessous. D'ici là, la maison répond à toute question.",
    'legal.contactLien': 'Contacter la maison',

    'p404.titre': 'Cette page a pris la mer',
    'p404.texte':
      "Le lien est peut-être ancien, ou l'adresse mal recopiée. Voici par où reprendre le voyage.",
    'p404.ou': 'Ou revenir à l’accueil',

    'a11y.allerContenu': 'Aller au contenu',
    'a11y.navigationPrincipale': 'Navigation principale',
    'a11y.piedDePage': 'Pied de page',
  },

  en: {
    'nav.etiquette': 'Main navigation',
    'nav.ouvrirMenu': 'Open menu',
    'nav.fermerMenu': 'Close menu',
    'nav.groupePrince': 'Prince Edja · browse',
    'nav.ouvrirGroupe': 'Show sub-sections',
    'nav.fermerGroupe': 'Hide sub-sections',

    'form.choisir': 'Choose…',

    'recherche.declencheur': 'Search',
    'recherche.ouvrir': 'Open search',
    'recherche.fermer': 'Close search',
    'recherche.titre': 'Search',
    'recherche.champ': 'Search an article, a film, a destination, an object',
    'recherche.vide': 'Type a few letters. Results are grouped by type.',
    'recherche.aucunResultat': 'No results. Try a place, a theme or a title.',
    'recherche.indication': 'Use the arrow keys to browse, Enter to open.',
    'recherche.aVenir': 'coming soon',
    'recherche.resultatUn': 'result',
    'recherche.resultatsPlusieurs': 'results',

    'type.article': 'Articles',
    'type.film': 'Films & episodes',
    'type.destination': 'Destinations',
    'type.objet': 'Objects',

    'fil.etiquette': 'Breadcrumb',
    'fil.pageCourante': 'Current page',

    'langue.etiquette': 'Choose language',
    'langue.courante': 'Current language',
    'langue.changerPrefixe': 'Switch to',

    'cta.travailler': 'Work with Prince',
    'hero.ctaHistoire': 'Discover my story',
    'hero.ctaTravailler': 'Work with me',

    'mascotte.surTitre': 'My universe, my adventure',
    'mascotte.cta': 'Discover my universe',

    'preuves.etiquette': 'Key figures',
    'mentions.etiquette': 'Mentions',
    'preuves.aFournir': 'To be provided',

    'alaune.article': 'Latest article',
    'alaune.film': 'Latest film',

    'collab.logoAFournir': 'Logo to be provided',
    'collab.nomAFournir': 'Name to be provided',

    'newsletter.titre': 'The griot letter',
    'newsletter.titreLongue': 'Receive the letter',
    'newsletter.prenom': 'First name',
    'newsletter.email': 'Email',
    'newsletter.pays': 'Country',
    'newsletter.consentement': 'I agree to receive the letter.',
    'newsletter.consentementRequis': 'This box is required to receive the letter.',
    'newsletter.fermer': 'Close the window',
    'newsletter.cta': 'Subscribe',
    'newsletter.confirme':
      'Subscription recorded. The confirmation email will follow once the sending service is ready.',
    'newsletter.metaPreferences': 'Choose what you want to receive from the griot letter.',
    'newsletter.metaDesinscription': 'Unsubscribe from the griot letter.',
    'newsletter.confirmeCompact':
      'Subscription recorded. The confirmation email will follow once the sending service is ready.',
    'newsletter.dejaInscrit': 'This address is already subscribed to the griot letter.',
    'newsletter.emailInvalide': 'Please enter a valid email address.',
    'newsletter.inscriptionEchoue':
      'The subscription did not go through. Please try again in a moment or write to the contact address directly.',
    'newsletter.retourAccueil': 'Back home',
    'newsletter.pageTitre': 'The griot letter',
    'newsletter.preferences': 'Preferences',
    'newsletter.desinscription': 'Unsubscribe',
    'newsletter.verification': 'Checking…',
    'newsletter.confirmationOk': 'Your address is confirmed. Welcome to the griot letter.',
    'newsletter.desinscriptionOk': 'You are unsubscribed. You will no longer receive our emails.',
    'newsletter.lienInvalide':
      'This link is no longer valid or was not found. Check the link from the email, or write to the contact address.',
    'newsletter.lienConfirmationRequis':
      'The confirmation link is in the letter’s confirmation email.',
    'newsletter.lienDesinscriptionRequis':
      'The unsubscribe link is at the bottom of each email from the letter.',

    'b2b.succes': 'Request sent. The house replies within 48 working hours.',
    'b2b.choisirType': 'Choose the type of partnership',
    'histoires.aLaUne': 'Featured project',
    'histoires.chapo':
      'Films, series, archives and memories: the documentary platform of Prince Edja.',
    'histoires.festivals': 'Festivals, awards and screenings',
    'journal.aucunArticle': 'No article in this category yet.',
    'journal.minLecture': 'min read',

    'achat.bientot': 'Online purchase coming soon',
    'achat.panierBientot': 'Basket coming soon',
    'achat.indisponible': 'Online shopping is coming. In the meantime, add the pieces you like to your selection: the house will reply with availability and prices.',

    'boutique.photoAVenir': 'Photo coming soon',
    'demande.titre': 'Your request',
    'demande.fermer': 'Close the request',
    'demande.vide': 'No piece selected yet.',
    'demande.surDemande': 'On request',
    'demande.retirer': 'Remove',
    'demande.envoyer': 'Send the request',
    'demande.nom': 'Your name',
    'demande.email': 'Your email',
    'demande.message': 'A note for the house (optional)',
    'demande.envoyee':
      'Your request went through. The house replies with availability and lead times.',
    'demande.messagerie':
      'Your email client just opened with the selection. The house replies with availability and lead times.',
    'demande.echec':
      'Sending failed. Try again in a moment, or write to the house directly.',
    'demande.explication':
      'The collection is sold on request: no payment happens on this site. Validated prices will appear here once the house provides them.',
    'demande.vider': 'Clear the selection',
    'demande.declencheur': 'View my selection',

    'carte.ajouter': 'Add to my request',

    'catalogue.titre': 'Collection catalogue',
    'catalogue.recherche': 'Search a piece',
    'catalogue.categorie': 'Category',
    'catalogue.toutesCategories': 'All categories',
    'catalogue.aucunResultat': 'No piece matches this search.',
    'catalogue.reinitialiser': 'Show all',
    'catalogue.selectionActive': 'Your selection contains pieces.',
    'catalogue.type': 'Type',
    'catalogue.tousTypes': 'All products',
    'catalogue.bijoux': 'Jewellery',
    'catalogue.livres': 'Books',
    'catalogue.tri': 'Sort by',
    'catalogue.tri.nouveautes': 'Newest',
    'catalogue.tri.nom': 'Name A–Z',
    'catalogue.tri.prix-croissant': 'Price, low to high',
    'catalogue.tri.prix-decroissant': 'Price, high to low',
    'catalogue.disponibles': 'Available only',
    'catalogue.createur': 'Maker',
    'catalogue.tousCreateurs': 'All makers',
    'catalogue.produit': 'product',
    'catalogue.produits': 'products',
    'catalogue.aucunProduit': 'No product matches these filters.',
    'catalogue.effacer': 'Clear filters',
    'catalogue.liste': 'Products',
    'pagination.precedent': 'Previous',
    'pagination.suivant': 'Next',
    'pagination.page': 'Page',
    'pagination.sur': 'of',
    'boutique.page': 'Edja Shop — page',
    'b2b.erreur': 'Sending failed. Write directly to contact@ohenetour.com.',
    'formulaire.ferme':
      'Your message is sent from your own mail app: the button prepares an email to',
    'formulaire.preparer': 'Prepare the email',
    'formulaire.messagerie':
      'Your mail app opens with the message ready to send. Nothing opened? Write to',

    'curseur.voir': 'View',

    'legal.aFournir': 'Being drafted',
    'legal.aFournirTexte':
      'The text of this page is being drafted and will be published once approved. It will cover the points below. In the meantime, the house answers any question.',
    'legal.contactLien': 'Contact the house',

    'p404.titre': 'This page has gone to sea',
    'p404.texte':
      'The link may be old, or the address mistyped. Here is where to pick the journey back up.',
    'p404.ou': 'Or go back home',

    'a11y.allerContenu': 'Skip to content',
    'a11y.navigationPrincipale': 'Main navigation',
    'a11y.piedDePage': 'Footer',
  },
} satisfies Record<Langue, Record<string, string>>

export type CleTraduction = keyof (typeof DICTIONNAIRE)['fr']

/** Accord de nombre, sans fonction dans le dictionnaire. */
export function avecPluriel(n: number, un: string, plusieurs: string): string {
  return `${n} ${n > 1 ? plusieurs : un}`
}
