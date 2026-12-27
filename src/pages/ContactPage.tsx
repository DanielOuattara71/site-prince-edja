import { txt } from '@/lib/texteLangue'
import { useEffect, useRef, useState } from 'react'
import { CONTACT_MOTIFS, UNIVERS } from '@/acces/preuves'
import { SITE } from '@/acces/site'
import { useSeo } from '@/hooks/useSeo'
import { Section } from '@/components/layout/Section'
import { TitrePlein } from '@/components/motion/TitrePlein'
import { Reveal } from '@/components/motion/Reveal'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Input, Select, Textarea } from '@/components/ui/Field'
import { emailContact, envoyerContact, estRobot, formulairesOuverts } from '@/lib/formulaire'
import { useLangue } from '@/i18n/contexteLangue'
import { compter, majuscule } from '@/lib/compter'
import { Button } from '@/components/ui/Button'
import { AvisFormulaireFerme } from '@/components/ui/AvisFormulaireFerme'

const SUBJECT_OPTIONS = (motifs: typeof CONTACT_MOTIFS, langue: 'fr' | 'en') => [
  ...motifs.map((motif) => txt(motif, 'titre', langue)),
  langue === 'en' ? 'Other request' : 'Autre demande',
]

type FormStatus = 'idle' | 'sending' | 'success' | 'error' | 'messagerie'

function ContactForm() {
  const { l, t, langue } = useLangue()
  const formRef = useRef<HTMLFormElement>(null)
  const succesRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<FormStatus>('idle')

  // Le focus suivait le bouton d'envoi, démonté avec le formulaire : il retombait sur
  // le `<body>`, et un lecteur d'écran ne disait plus rien. Il va sur la confirmation.
  useEffect(() => {
    if (status === 'success') succesRef.current?.focus()
  }, [status])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!formRef.current || estRobot(formRef.current)) return

    // Sans API : la messagerie du visiteur s'ouvre avec l'e-mail prêt (décision § 8.1).
    if (!formulairesOuverts) {
      window.location.href = emailContact(new FormData(formRef.current), SITE.email)
      setStatus('messagerie')
      return
    }

    setStatus('sending')
    const envoye = await envoyerContact(formRef.current)
    if (envoye) {
      setStatus('success')
      formRef.current.reset()
    } else {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div
        ref={succesRef}
        role="status"
        tabIndex={-1}
        className="flex h-full flex-col items-start justify-center gap-5 rounded-xl border border-sand-200 bg-sand-100 p-10"
      >
        <p className="font-display uppercase text-heading-md text-ink-900">
          {l({ fr: 'Message envoyé', en: 'Message sent' })}
          <span aria-hidden className="text-clay-500">
            .
          </span>
        </p>
        <p className="text-body text-ink-500">
          {l({
            fr: 'Merci, l’équipe revient vers vous rapidement. Pour une demande presse urgente, écrivez directement à',
            en: 'Thank you, the team will get back to you soon. For an urgent press request, write directly to',
          })}{' '}
          {SITE.email}.
        </p>
        <Button variant="ghost-dark" onClick={() => setStatus('idle')}>
          Envoyer un autre message
        </Button>
      </div>
    )
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl border border-sand-200 bg-sand-100 p-8 sm:p-10"
    >
      {!formulairesOuverts && <AvisFormulaireFerme />}

      {/* Champ piège du contrat (`siteWeb`) : invisible, laissé vide par un humain. */}
      <input
        type="text"
        name="siteWeb"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
      />

      <Input
        label={l({ fr: 'Votre nom', en: 'Your name' })}
        id="nom"
        autoComplete="name"
        required
        placeholder={l({ fr: 'Nom et prénom', en: 'First and last name' })}
      />
      <Input
        label={l({ fr: 'Votre email', en: 'Your email' })}
        id="email"
        type="email"
        autoComplete="email"
        required
        placeholder="vous@exemple.com"
      />
      <Select
        label={l({ fr: 'Votre demande', en: 'Your request' })}
        id="demande"
        options={SUBJECT_OPTIONS(CONTACT_MOTIFS, langue)}
        optionVide={l({ fr: 'Choisissez votre demande', en: 'Choose your request' })}
        required
      />
      <Textarea
        label={l({ fr: 'Votre message', en: 'Your message' })}
        id="message"
        required
        placeholder={l({
          fr: 'Parlons du prochain récit…',
          en: 'Let’s talk about the next story…',
        })}
      />

      {/* Messages d'état montés en permanence : insérés au moment de l'événement, ils
          ne sont pas annoncés de façon fiable par les lecteurs d'écran. Le succès
          quitte ce formulaire ; l'échec et l'ouverture de la messagerie y vivent. */}
      <div role="status" aria-live="polite">
        {status === 'messagerie' ? <AvisFormulaireFerme etat="messagerie" /> : null}
      </div>
      <div role="alert" aria-live="assertive" className="min-h-6">
        {status === 'error' ? (
          <p className="text-caption font-semibold text-clay-700">
            {l({
              fr: 'L’envoi n’a pas abouti. Écrivez-nous à',
              en: 'Your message could not be sent. Write to us at',
            })}{' '}
            {SITE.email}.
          </p>
        ) : null}
      </div>

      <Button type="submit" magnetic={false} disabled={status === 'sending'}>
        {status === 'sending'
          ? 'Envoi en cours…'
          : formulairesOuverts
            ? l({ fr: 'Envoyer le message', en: 'Send the message' })
            : t('formulaire.preparer')}
      </Button>
    </form>
  )
}

export default function ContactPage() {
  const { l, langue } = useLangue()
  useSeo({
    title: 'Contact · Prince Edja',
    description: l({
      fr: 'Partenariats, productions, conférences, presse, projections : parlons du prochain récit. Abidjan · Côte d’Ivoire.',
      en: 'Partnerships, productions, talks, press, screenings: let’s talk about the next story. Abidjan · Côte d’Ivoire.',
    }),
  })

  return (
    <>
      <Section
        tone="light"
        container={false}
        padded={false}
        className="marge-large pt-32 pb-20 lg:pt-40 lg:pb-28"
      >
        <Eyebrow className="mb-3">Contact</Eyebrow>
        <TitrePlein
          texte={l({ fr: 'Parlons du prochain récit', en: 'Let’s talk about the next story' })}
          uneLigne="ordinateur"
          point
          className="[--corps-max:3.75rem] md:[--corps-max:100rem]"
        />
        <div className="mt-8 grid lg:mt-10 lg:grid-cols-12 lg:gap-5">
          <p className="max-w-2xl text-body-lg text-ink-700 lg:col-span-6 lg:col-start-7">
            {l({
              fr: "Partenariats, productions, conférences, presse, projections et collaborations de marque. Décrivez votre projet en quelques lignes : la réponse vient d'une personne, pas d'un formulaire.",
              en: 'Partnerships, productions, talks, press, screenings and brand collaborations. Describe your project in a few lines: a person replies, not a form.',
            })}
          </p>
        </div>

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-5">
          <div className="space-y-10 lg:col-span-5">
            {CONTACT_MOTIFS.map((motif, index) => (
              <Reveal key={motif.numero} delay={index * 0.06}>
                <div className="border-t border-sand-200 pt-6">
                  <p aria-hidden className="font-display text-heading-sm text-clay-600">
                    {motif.numero}
                  </p>
                  <h2 className="mt-1 font-display uppercase text-heading-sm text-ink-900">
                    {txt(motif, 'titre', langue)}
                  </h2>
                  <p className="mt-2 max-w-md text-body text-ink-500">
                    {txt(motif, 'description', langue)}
                  </p>
                </div>
              </Reveal>
            ))}

            <Reveal delay={0.2}>
              <div className="border-t border-sand-200 pt-6">
                <p className="label-caps text-ink-500">En direct</p>
                <a
                  href={`mailto:${SITE.email}`}
                  className="mt-2 flex min-h-11 w-fit items-center font-display uppercase text-heading-sm text-ink-900 underline-offset-4 hover:underline"
                >
                  {SITE.email}
                </a>
                <p className="label-caps mt-3 text-ink-500">{SITE.localisation}</p>
              </div>
            </Reveal>

            <Reveal delay={0.25}>
              <div className="border-t border-sand-200 pt-6">
                <p className="label-caps text-ink-500">
                  {l({ fr: 'Délai de réponse', en: 'Response time' })}
                </p>
                <p className="mt-2 max-w-md text-body text-ink-700">
                  {l({
                    fr: "Chaque demande reçoit une réponse humaine sous 24 heures ouvrées. Si le projet n'est pas le bon, on le dit, et on oriente vers quelqu'un pour qui il l'est.",
                    en: 'Every request gets a human reply within 24 working hours. If the project is not right for us, we say so and point you to someone it suits.',
                  })}
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-7">
            <ContactForm />
          </Reveal>
        </div>
      </Section>

      {/* Les univers, repris de « Travailler avec Prince » : ils disent ce que la maison sait
          faire, le formulaire au-dessus dit comment la contacter. */}
      <Section tone="light" container={false} className="marge-large bg-sand-150">
        <Eyebrow className="mb-3">{l({ fr: 'Les univers', en: 'The worlds' })}</Eyebrow>
        <h2 className="font-display uppercase text-display-lg">
          {l({
            fr: `${majuscule(compter(UNIVERS.length, 'fr', 'une maison', 'maisons'))} dans la maison`,
            en: `${majuscule(compter(UNIVERS.length, 'en', 'one house', 'houses'))} within the house`,
          })}
          <span aria-hidden className="text-clay-500">
            .
          </span>
        </h2>

        <ul className="mt-12 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-y-16">
          {UNIVERS.map((univers, index) => (
            <li key={univers.numero}>
              <Reveal delay={(index % 3) * 0.08} className="border-t border-ink-900 pt-5">
                <p aria-hidden className="font-display text-heading-sm text-clay-600 tnum">
                  {univers.numero}
                </p>
                <h3 className="mt-8 font-display uppercase text-heading-md lg:mt-14">
                  {txt(univers, 'nom', langue)}
                </h3>
                <p className="mt-3 max-w-sm text-body-lg text-ink-700">
                  {txt(univers, 'pitch', langue)}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
