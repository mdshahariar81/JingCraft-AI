import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

const eras = [
  {
    period: '5000–2000 BCE',
    title: 'The Origins of Ceramics',
    subtitle: 'NEOLITHIC PERIOD',
    description:
      'The earliest Chinese pottery emerged from everyday life. Hand-shaped vessels, simple forms and early decorative techniques laid the foundation for a remarkable ceramic tradition.',
    image: '/images/craft/ceramic-shaping.png',
    alignment: 'left',
  },
  {
    period: '1600–221 BCE',
    title: 'Bronze Age Influence',
    subtitle: 'SHANG & ZHOU DYNASTIES',
    description:
      'Ceramic vessels began reflecting the forms and decorative language of bronze ritual objects, evolving alongside spiritual practices and early Chinese civilization.',
    image: '/images/craft/hand-painting.png',
    alignment: 'right',
  },
  {
    period: '206 BCE–220 CE',
    title: 'The Rise of Glazed Pottery',
    subtitle: 'HAN DYNASTY',
    description:
      'Advances in firing technology and glazing introduced new surfaces, colours and shapes, making ceramics increasingly sophisticated and widely used.',
    image: '/images/craft/glazing.png',
    alignment: 'left',
  },
  {
    period: '618–907 CE',
    title: 'A Golden Age of Colour',
    subtitle: 'TANG DYNASTY',
    description:
      'Tang sancai brought vibrant green, amber and cream glazes to life. Ceramic art reflected a cosmopolitan world shaped by trade, culture and artistic exchange.',
    image: '/images/museum/tang-sancai.jpg',
    alignment: 'right',
  },
  {
    period: '960–1279 CE',
    title: 'The Beauty of Simplicity',
    subtitle: 'SONG DYNASTY',
    description:
      'Song ceramics celebrated restraint, natural textures and subtle glaze tones. Celadon and other refined ceramic traditions embodied a profound aesthetic philosophy.',
    image: '/images/museum/song-celadon.jpg',
    alignment: 'left',
  },
  {
    period: '1368–1912 CE',
    title: 'The Imperial Masterpieces',
    subtitle: 'MING & QING DYNASTIES',
    description:
      'Blue and white porcelain, intricate enamel decoration and extraordinary craftsmanship transformed Chinese ceramics into internationally celebrated works of art.',
    image: '/images/museum/blue-white.jpg',
    alignment: 'right',
  },
]

export default function JourneyThroughTime() {
  const { t } = useTranslation()
  const timelineRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 70%', 'end 70%'],
  })

  const lineProgress = useTransform(scrollYProgress, [0, 1], [0, 1])

  const eraKeys = ['origins', 'bronze', 'han', 'tang', 'song', 'imperial'] as const

  const localizedEras = eras.map((era, index) => {
    const key = eraKeys[index]
    const prefix = `museumPage.journey.eras.${key}`

    return {
      ...era,
      title: t(`${prefix}.title`),
      subtitle: t(`${prefix}.subtitle`),
      description: t(`${prefix}.description`),
    }
  })

  return (
    <section
      id="journey-through-time"
      className="relative overflow-hidden bg-[#10263B] px-5 py-24 text-[#F5F2E9] sm:px-8 sm:py-28 lg:px-16 lg:py-36"
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_15%,rgba(217,164,65,0.08),transparent_60%)]" />

      <div className="relative mx-auto max-w-[1440px]">

        {/* Section Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mx-auto mb-20 max-w-3xl text-center sm:mb-28 lg:mb-32"
        >
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="text-[10px] tracking-[0.25em] text-[#D9A441] sm:text-xs">
              {t('museumPage.journey.eyebrow')}
            </span>
          </div>

          <h2 className="font-serif text-4xl leading-tight sm:text-5xl lg:text-7xl">
            {t('museumPage.journey.title')}
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#B7C7D7]/80 sm:mt-7 sm:text-base sm:leading-8">
            {t('museumPage.journey.description')}
          </p>
        </motion.div>

        {/* Scroll-linked Timeline */}
        <div ref={timelineRef} className="relative">

          {/* Static timeline track */}
          <div className="pointer-events-none absolute bottom-0 left-[11px] top-0 w-px bg-[#D9A441]/15 md:left-1/2 md:-translate-x-1/2" />

          {/* Scroll-progress track */}
          <motion.div
            className="pointer-events-none absolute left-[11px] top-0 z-[1] w-px origin-top bg-[#D9A441] md:left-1/2 md:-translate-x-1/2"
            style={{
              height: '100%',
              scaleY: lineProgress,
            }}
          />

          <div className="space-y-24 sm:space-y-32 lg:space-y-40">

            {localizedEras.map((era) => (
              <TimelineItem key={era.title} era={era} />
            ))}

          </div>
        </div>

        {/* Closing statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-24 text-center sm:mt-32 lg:mt-40"
        >
          <div className="mx-auto mb-6 h-px w-12 bg-[#D9A441]/50" />

          <p className="font-serif text-xl italic leading-relaxed text-[#D9A441]/90 sm:text-2xl lg:text-3xl">
            {t('museumPage.journey.closing')}
          </p>

          <p className="mt-5 text-[9px] tracking-[0.25em] text-white/40 sm:text-xs">
            {t('museumPage.journey.closingLabel')}
          </p>
        </motion.div>

      </div>
    </section>
  )
}

/* =========================================================
   TIMELINE ITEM

   Scroll-linked milestone activation.
   No decorative numbering.
========================================================= */

function TimelineItem({
  era,
}: {
  era: (typeof eras)[number]
}) {
  const markerRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: markerRef,
    offset: ['start 80%', 'start 55%'],
  })

  const markerScale = useTransform(
    scrollYProgress,
    [0, 1],
    [0.75, 1.35],
  )

  const markerOpacity = useTransform(
    scrollYProgress,
    [0, 1],
    [0.45, 1],
  )

  const markerBackground = useTransform(
    scrollYProgress,
    [0, 1],
    ['#10263B', '#D9A441'],
  )

  const imageLeft = era.alignment === 'left'

  return (
    <motion.article
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, ease: 'easeOut' }}
      className="relative grid grid-cols-1 items-center md:grid-cols-2 md:gap-12 lg:gap-24"
    >

      {/* Scroll-active timeline point */}
      <motion.div
        ref={markerRef}
        style={{
          scale: markerScale,
          opacity: markerOpacity,
          backgroundColor: markerBackground,
        }}
        className="absolute left-[11px] top-8 z-10 h-3 w-3 -translate-x-1/2 rounded-full border border-[#D9A441] md:left-1/2 md:top-1/2 md:-translate-y-1/2"
      />

      {/* Artwork */}
      <div
        className={`relative pl-8 md:pl-0 ${
          imageLeft ? 'md:order-1' : 'md:order-2'
        }`}
      >
        <div className="group relative overflow-hidden rounded-sm">

          <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/11]">
            <img
              src={era.image}
              alt={era.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.035]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#071725]/50 via-transparent to-[#071725]/5" />
          </div>

          {/* Date */}
          <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6">
            <span className="inline-flex border border-[#D9A441]/35 bg-[#10263B]/80 px-3 py-2 text-[9px] tracking-[0.16em] text-[#D9A441] backdrop-blur-md sm:px-4 sm:text-xs">
              {era.period}
            </span>
          </div>

          <div className="pointer-events-none absolute inset-0 border border-white/[0.06]" />

        </div>
      </div>

      {/* Editorial Content */}
      <div
        className={`relative flex flex-col pl-8 pt-8 md:pl-0 md:pt-0 ${
          imageLeft
            ? 'md:order-2 md:items-start md:text-left'
            : 'md:order-1 md:items-end md:text-right'
        }`}
      >
        <div className="w-full max-w-[560px]">

          <span className="text-[10px] tracking-[0.25em] text-[#D9A441] sm:text-xs">
            {era.subtitle}
          </span>

          <h3
            className={`mt-4 font-serif text-3xl leading-[1.15] text-[#F5F2E9] sm:text-4xl lg:text-5xl ${
              imageLeft ? 'text-left' : 'text-left md:text-right'
            }`}
          >
            {era.title}
          </h3>

          <p
            className={`mt-5 max-w-[500px] text-sm leading-7 text-[#B7C7D7]/80 sm:mt-6 sm:text-base sm:leading-8 ${
              imageLeft
                ? 'text-left'
                : 'text-left md:ml-auto md:text-right'
            }`}
          >
            {era.description}
          </p>

          <div
            className={`mt-7 flex ${
              imageLeft ? 'justify-start' : 'justify-start md:justify-end'
            }`}
          >
            <span className="h-px w-14 bg-[#D9A441]/55" />
          </div>

        </div>
      </div>

    </motion.article>
  )
}
