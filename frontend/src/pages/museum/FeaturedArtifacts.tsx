import { motion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'

const artifacts = [
  {
    id: '01',
    translationKey: 'porcelain',
    name: 'The Art of Porcelain',
    subtitle: 'Blue & White Masterpiece',
    dynasty: 'Ming Dynasty',
    period: '14th–17th Century',
    technique: 'Underglaze cobalt painting',
    material: 'Porcelain',
    image: '/images/museum/featured-artifacts/blue_white_vase.png',
    description:
      'A timeless expression of Chinese porcelain artistry. Delicate cobalt brushwork unfolds across a luminous white surface, reflecting the refinement of Ming ceramic traditions.',
    label: 'BLUE & WHITE',
  },
  {
    id: '02',
    translationKey: 'celadon',
    name: 'The Serenity of Celadon',
    subtitle: 'The Beauty of Simplicity',
    dynasty: 'Song Dynasty',
    period: '10th–13th Century',
    technique: 'High-fired glaze',
    material: 'Stoneware',
    image: '/images/museum/featured-artifacts/celadon_bowl.png',
    description:
      'Admired for its quiet elegance, celadon transforms subtle glaze tones into an art of restraint. Its jade-like surface and refined forms reflect a tradition that celebrates balance, simplicity and natural beauty.',
    label: 'CELADON',
  },
  {
    id: '03',
    translationKey: 'horse',
    name: 'The Spirit of the Horse',
    subtitle: 'Tang Sancai Sculpture',
    dynasty: 'Tang Dynasty',
    period: '7th–9th Century',
    technique: 'Three-colour lead glazing',
    material: 'Ceramic',
    image: '/images/museum/featured-artifacts/tang_sancai_horse.png',
    description:
      'A celebration of movement, vitality and cultural exchange. Tang sancai figures capture the confidence and energy of an era when horses symbolized power, prestige and connection.',
    label: 'TANG SANCAI',
  },
  {
    id: '04',
    translationKey: 'familleRose',
    name: 'The Elegance of Colour',
    subtitle: 'Famille Rose Decorative Jar',
    dynasty: 'Qing Dynasty',
    period: '18th–19th Century',
    technique: 'Overglaze enamel painting',
    material: 'Porcelain',
    image: '/images/museum/featured-artifacts/famille_rose_jar.png',
    description:
      'Floral compositions, layered colours and refined enamel details embody the decorative sophistication of Qing porcelain. A harmony of craftsmanship, symbolism and artistic imagination.',
    label: 'FAMILLE ROSE',
  },
]

export default function FeaturedArtifacts() {
  const { t } = useTranslation()
  const sectionRef = useRef<HTMLElement>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#f5f1e7] text-[#19324d]"
      style={{ height: '400svh' }}
    >
      {/* STICKY EXHIBITION STAGE */}

      <div className="sticky top-[72px] flex h-[calc(100svh-72px)] flex-col overflow-hidden lg:top-[68px] lg:h-[calc(100svh-68px)]">

        {/* SECTION HEADER */}

        <header className="relative z-20 mx-auto w-full max-w-[1400px] shrink-0 px-4 pb-5 pt-4 text-center sm:px-8 sm:pb-4 sm:pt-5 md:px-12 md:pt-7 lg:px-20 lg:pb-5 lg:pt-9">

          <p className="text-[9px] tracking-[0.16em] text-[#a47a3e] sm:text-[10px] sm:tracking-[0.18em] md:text-xs">
            {t('museumPage.featuredArtifacts.eyebrow')}
          </p>

          <h2 className="mt-2 font-serif text-[30px] leading-[1.08] tracking-tight sm:text-4xl md:mt-3 md:text-5xl lg:text-6xl">
            {t('museumPage.featuredArtifacts.title')}
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-[12px] leading-[1.6] text-[#718096] sm:text-sm md:mt-3 md:text-base md:leading-7">
            {t('museumPage.featuredArtifacts.description')}
          </p>

        </header>

        {/* EXHIBITION CONTENT */}

        <div className="relative mx-auto min-h-0 w-full max-w-[1400px] flex-1 px-3 sm:px-8 md:px-12 lg:px-20">

          <div className="relative h-full w-full">

            {artifacts.map((artifact, index) => (
              <ArtifactSlide
                key={artifact.id}
                artifact={artifact}
                index={index}
                progress={scrollYProgress}
              />
            ))}

          </div>

        </div>

      </div>

    </section>
  )
}

/* =========================================================
   SINGLE ARTIFACT SLIDE

   Mobile:
   Compact artwork area + scrollable information

   Desktop:
   Artwork left + information right
========================================================= */

function ArtifactSlide({
  artifact,
  index,
  progress,
}: {
  artifact: (typeof artifacts)[number]
  index: number
  progress: ReturnType<typeof useScroll>['scrollYProgress']
}) {
  const { t } = useTranslation()
  const start = index * 0.25

  const opacity = useTransform(
    progress,
    index === 0
      ? [0, 0.18, 0.25]
      : index === 3
        ? [0.75, 0.82, 1]
        : [start, start + 0.05, start + 0.2, start + 0.25],
    index === 0
      ? [1, 1, 0]
      : index === 3
        ? [0, 1, 1]
        : [0, 1, 1, 0],
  )

  const scale = useTransform(
    progress,
    [start, Math.min(start + 0.12, 1)],
    [0.94, 1],
  )

  const contentY = useTransform(
    progress,
    [start, Math.min(start + 0.12, 1)],
    [16, 0],
  )

  return (
    <motion.div
      className="absolute inset-0 grid grid-cols-1 grid-rows-[45%_55%] lg:grid-cols-[54%_46%] lg:grid-rows-1"
      style={{ opacity }}
    >

      {/* ARTWORK REGION */}

      <div className="relative flex min-h-0 items-center justify-center overflow-hidden">

        {/* Decorative rings */}

        <div className="pointer-events-none absolute aspect-square w-[78%] max-w-[230px] rounded-full border border-[#d9c9a8]/40 sm:max-w-[320px] md:max-w-[400px] lg:max-w-[520px]" />

        <div className="pointer-events-none absolute aspect-square w-[66%] max-w-[190px] rounded-full border border-[#d9c9a8]/30 sm:max-w-[250px] md:max-w-[340px] lg:max-w-[430px]" />

        <div className="pointer-events-none absolute aspect-square w-[70%] rounded-full bg-[#e8dfcc]/40 blur-3xl" />

        {/* Ceramic image */}

        <motion.img
          src={artifact.image}
          alt={t(`museumPage.featuredArtifacts.items.${artifact.translationKey}.name`)}
          className="relative z-10 h-[82%] w-[88%] object-contain sm:h-[85%] sm:w-[85%] lg:h-[78%] lg:w-[90%]"
          style={{ scale }}
          draggable={false}
        />

        {/* Artwork label */}

        <div className="absolute bottom-1 z-20 sm:bottom-3 lg:bottom-[8%]">

          <span className="inline-block border border-[#d9c9a8] bg-[#f5f1e7]/90 px-3 py-1.5 text-[8px] tracking-[0.16em] text-[#a47a3e] sm:text-[9px]">
            {t('museumPage.featuredArtifacts.artworkLabel')}
          </span>

        </div>

      </div>

      {/* INFORMATION REGION */}

      <motion.article
        className="relative flex min-h-0 flex-col overflow-y-auto overscroll-contain px-5 pb-4 pt-3 sm:px-4 sm:pt-4 lg:justify-center lg:overflow-visible lg:px-8 lg:pt-0 xl:px-12"
        style={{ y: contentY }}
      >

        {/* Artifact label */}

        <div className="mb-2 sm:mb-3 lg:mb-5">

          <span className="text-[9px] tracking-[0.14em] text-[#a47a3e] sm:text-xs">
            {t(`museumPage.featuredArtifacts.items.${artifact.translationKey}.label`)}
          </span>

        </div>

        {/* Subtitle */}

        <span className="text-[10px] leading-5 tracking-[0.04em] text-[#8b9aaa] sm:text-xs lg:text-sm">
          {t(`museumPage.featuredArtifacts.items.${artifact.translationKey}.subtitle`)}
        </span>

        {/* Title */}

        <h3 className="mt-1 font-serif text-[25px] leading-[1.12] tracking-tight sm:text-3xl md:text-4xl lg:mt-3 lg:text-5xl">
          {t(`museumPage.featuredArtifacts.items.${artifact.translationKey}.name`)}
        </h3>

        {/* Dynasty */}

        <p className="mt-2 text-[12px] text-[#b58b4c] sm:text-xs lg:mt-3 lg:text-sm">
          {t(`museumPage.featuredArtifacts.items.${artifact.translationKey}.dynasty`)}
        </p>

        {/* Description label */}

        <div className="mt-4 sm:mt-5 lg:mt-7">

          <span className="text-[9px] tracking-[0.16em] text-[#a47a3e] sm:text-xs">
            {t('museumPage.featuredArtifacts.closerLook')}
          </span>

        </div>

        {/* Description */}

        <p className="mt-2 max-w-lg text-[12px] leading-[1.65] text-[#718096] sm:text-sm sm:leading-6 lg:mt-4 lg:text-base lg:leading-8">
          {t(`museumPage.featuredArtifacts.items.${artifact.translationKey}.description`)}
        </p>

        {/* Metadata */}

        <div className="mt-4 grid grid-cols-[0.85fr_1.35fr_0.8fr] gap-3 border-t border-[#d9c9a8]/70 pt-4 sm:mt-5 sm:gap-4 sm:pt-4 lg:mt-7 lg:gap-5 lg:pt-6">

          <Metadata
            label={t("museumPage.featuredArtifacts.metadata.period")}
            value={t(`museumPage.featuredArtifacts.items.${artifact.translationKey}.period`)}
          />

          <Metadata
            label={t("museumPage.featuredArtifacts.metadata.technique")}
            value={t(`museumPage.featuredArtifacts.items.${artifact.translationKey}.technique`)}
          />

          <Metadata
            label={t("museumPage.featuredArtifacts.metadata.material")}
            value={t(`museumPage.featuredArtifacts.items.${artifact.translationKey}.material`)}
          />

        </div>

      </motion.article>

    </motion.div>
  )
}

/* =========================================================
   METADATA
========================================================= */

function Metadata({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="min-w-0">

      <span className="text-[8px] tracking-[0.1em] text-[#a47a3e] sm:text-[9px] lg:text-[10px]">
        {label}
      </span>

      <p className="mt-1 break-words font-serif text-[10px] leading-[1.45] text-[#19324d] sm:text-xs sm:leading-5 lg:mt-2 lg:text-sm lg:leading-6">
        {value}
      </p>

    </div>
  )
}