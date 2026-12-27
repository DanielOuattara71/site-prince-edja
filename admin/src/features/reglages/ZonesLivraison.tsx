import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { parametres } from '@/api/endpoints/reglages'
import type { Parametres, ZoneLivraison } from '@/api/schemas/reglages'
import { useNotifications } from '@/components/retours/contexte-notifications'
import { Alerte } from '@/components/ui/Alerte'
import { Bouton } from '@/components/ui/Bouton'
import { Case } from '@/components/ui/Case'
import { Champ } from '@/components/ui/Champ'
import { t } from '@/i18n/fr'
import { messageErreur } from '@/lib/message-erreur'

/** Zones de livraison et tarifs (contrat 1.28.0 § 47) : la commande lit cette liste, rien d'autre. */

interface Saisie {
  id: string
  nom: string
  nomEn: string
  frais: string
  delai: string
  delaiEn: string
  retrait: boolean
}

const versSaisie = (z: ZoneLivraison): Saisie => ({
  id: z.id,
  nom: z.nom.fr,
  nomEn: z.nom.en ?? '',
  frais: String(z.frais),
  delai: z.delai?.fr ?? '',
  delaiEn: z.delai?.en ?? '',
  retrait: z.retrait,
})

const versZone = (s: Saisie): ZoneLivraison => ({
  id: s.id,
  nom: { fr: s.nom.trim(), ...(s.nomEn.trim() ? { en: s.nomEn.trim() } : {}) },
  frais: Number(s.frais),
  ...(s.delai.trim()
    ? { delai: { fr: s.delai.trim(), ...(s.delaiEn.trim() ? { en: s.delaiEn.trim() } : {}) } }
    : {}),
  retrait: s.retrait,
})

const valide = (s: Saisie) => s.nom.trim() !== '' && /^\d{1,7}$/.test(s.frais.trim())

export function ZonesLivraison({ reglages, admin }: { reglages: Parametres; admin: boolean }) {
  const client = useQueryClient()
  const notifier = useNotifications()
  const [zones, setZones] = useState(() => reglages.zonesLivraison.map(versSaisie))
  const [erreur, setErreur] = useState<string | null>(null)
  const changer = (id: string, champs: Partial<Saisie>) =>
    setZones((liste) => liste.map((z) => (z.id === id ? { ...z, ...champs } : z)))

  const enregistrer = useMutation({
    mutationFn: () =>
      parametres.modifier({ zonesLivraison: zones.map(versZone), version: reglages.version }),
    onSuccess: () => {
      notifier.succes(t('formulaire.enregistre'))
      void client.invalidateQueries({ queryKey: ['parametres'] })
    },
    onError: (e) => setErreur(messageErreur(e)),
  })

  return (
    <form
      noValidate
      aria-labelledby="zones-livraison"
      onSubmit={(evenement) => {
        evenement.preventDefault()
        if (!zones.every(valide)) return setErreur(t('livraison.erreur'))
        setErreur(null)
        enregistrer.mutate()
      }}
      className="space-y-4 rounded-md border border-sand-200 p-4"
    >
      <h2 id="zones-livraison" className="text-heading-sm text-ink-900">
        {t('livraison.titre')}
      </h2>
      <p className="text-caption text-ink-700">{t('livraison.aide')}</p>
      {zones.length === 0 ? <p className="text-body text-ink-700">{t('livraison.vide')}</p> : null}
      {zones.map((zone, rang) => (
        <fieldset
          key={zone.id}
          disabled={!admin}
          className="space-y-3 rounded-md border border-sand-200 bg-sand-100 p-4"
        >
          <legend className="px-1 text-caption font-semibold text-ink-900">
            {t('livraison.zone')} {rang + 1}
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Champ
              libelle={t('livraison.nom')}
              required
              maxLength={120}
              value={zone.nom}
              onChange={(e) => changer(zone.id, { nom: e.target.value })}
            />
            <Champ
              libelle={t('livraison.nomEn')}
              maxLength={120}
              value={zone.nomEn}
              onChange={(e) => changer(zone.id, { nomEn: e.target.value })}
            />
            <Champ
              libelle={t('livraison.delai')}
              aide={t('livraison.delaiAide')}
              maxLength={200}
              value={zone.delai}
              onChange={(e) => changer(zone.id, { delai: e.target.value })}
            />
            <Champ
              libelle={t('livraison.delaiEn')}
              maxLength={200}
              value={zone.delaiEn}
              onChange={(e) => changer(zone.id, { delaiEn: e.target.value })}
            />
            <Champ
              libelle={t('livraison.frais')}
              required
              inputMode="numeric"
              value={zone.frais}
              onChange={(e) => changer(zone.id, { frais: e.target.value })}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Case
              libelle={t('livraison.retrait')}
              checked={zone.retrait}
              onChange={(e) => changer(zone.id, { retrait: e.target.checked })}
            />
            <Bouton
              variante="discret"
              onClick={() => setZones((liste) => liste.filter((z) => z.id !== zone.id))}
            >
              <Trash2 aria-hidden className="size-4" />
              {t('livraison.retirer')}
              <span className="sr-only">{zone.nom || rang + 1}</span>
            </Bouton>
          </div>
        </fieldset>
      ))}
      {erreur ? <Alerte ton="erreur">{erreur}</Alerte> : null}
      <div className="flex flex-wrap gap-3">
        <Bouton
          variante="secondaire"
          disabled={!admin || zones.length >= 20}
          onClick={() =>
            setZones((liste) => [
              ...liste,
              {
                id: crypto.randomUUID(),
                nom: '',
                nomEn: '',
                frais: '',
                delai: '',
                delaiEn: '',
                retrait: false,
              },
            ])
          }
        >
          <Plus aria-hidden className="size-4" />
          {t('livraison.ajouter')}
        </Bouton>
        <Bouton type="submit" disabled={!admin || enregistrer.isPending}>
          {enregistrer.isPending ? t('barre.enregistrementEnCours') : t('formulaire.enregistrer')}
        </Bouton>
      </div>
    </form>
  )
}
