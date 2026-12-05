
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'

// Keeps image paths and brand colors independent of translation content.
const motifs = [
  {
    id: 'dragon',
    image: '/images/museum/motifs/dragon_vase.png',
    background: '#183653',
    foreground: '#F7F4EC',
    accent: '#D9B878',
  },
  {
    id: 'phoenix',
    image: '/images/museum/motifs/phoenix_motif.png',
    background: '#EDE5D5',
    foreground: '#183653',
    accent: '#A4752B',
  },
  {
    id: 'peony',
    image: '/images/museum/motifs/peony_motif.png',
    background: '#244B68',
    foreground: '#F7F4EC',
    accent: '#D9B878',
  },
  {
    id: 'lotus',
    image: '/images/museum/motifs/lotus_motif.png',
    background: '#F1EBDD',
    foreground: '#183653',
    accent: '#A4752B',
  },
]

export default function SymbolsMotifs() {
  const { t } = useTranslation()

  // Reads the translated content from the active language JSON file.
  const section = 'museumPage.symbolsMotifs'

  return (
    <section
      id="symbols-motifs"
      className="
        relative overflow-x-clip
        bg-[#F7F4EC] text-[#122E49]
        px-5 py-16
        sm:px-8 sm:py-20
        lg:px-16 lg:py-28
      "
    >
      {/* Existing decorative landscape background. */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[35%] opacity-[0.12]"
        style={{
          backgroundImage:
            "url('/images/museum/artistry-background.png')",
          backgroundPosition: 'center bottom',
          backgroundRepeat: 'no-repeat',
          backgroundSize: 'cover',
        }}
      />

      <div className="relative mx-auto max-w-[1440px]">

        {/* Section introduction: translated through i18next. */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mb-12 text-center sm:mb-16"
        >
          <p className="mb-4 text-[10px] font-semibold tracking-[0.28em] text-[#A4752B] sm:text-xs">
            {t(`${section}.eyebrow`)}
          </p>

          <h2 className="mx-auto max-w-3xl font-serif text-3xl leading-tight sm:text-4xl md:text-5xl lg:text-6xl">
            {t(`${section}.titleLineOne`)}
            <span className="italic text-[#A4752B]">
              {' '}{t(`${section}.titleLineTwo`)}
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#637487] sm:text-base sm:leading-8">
            {t(`${section}.description`)}
          </p>
        </motion.div>

        {/* Scroll instruction. */}
        <div className="mb-10 flex flex-col items-center gap-2 text-[#A4752B] sm:mb-14">
          <span className="text-[10px] font-semibold tracking-[0.25em]">
            {t(`${section}.scrollInstruction`)}
          </span>

          <motion.span
            animate={{ y: [0, 8, 0] }}
            transition={{
              duration: 1.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="text-2xl"
            aria-hidden="true"
          >
            ↓
          </motion.span>
        </div>

        {/* Responsive card stack. */}
        <div className="relative">
          {motifs.map((motif, index) => {
            const translationKey = `${section}.motifs.${motif.id}`

            return (
              <motion.article
                key={motif.id}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.65 }}
                style={{
                  zIndex: index + 1,
                  backgroundColor: motif.background,
                  color: motif.foreground,
                }}
                className="
                  relative mx-auto mb-8
                  flex h-auto min-h-0 w-full max-w-[1240px]
                  flex-col overflow-hidden rounded-xl
                  shadow-[0_18px_55px_rgba(18,46,73,0.13)]

                  lg:sticky lg:top-[12vh]
                  lg:mb-[14vh]
                  lg:h-[76vh] lg:min-h-[560px]
                  lg:flex-row lg:items-center lg:gap-10
                "
              >
                {/* Left side: Translated cultural information. */}
                <div className="
                  relative z-10 flex w-full flex-col justify-center
                  px-5 py-7
                  sm:px-9 sm:py-9
                  lg:flex-1 lg:px-12 lg:py-12
                  xl:px-14
                ">

                  {/* Card identification. */}
                  <div
                    className="
                      mb-4 flex flex-wrap items-center gap-3
                      text-[9px] font-semibold tracking-[0.2em]
                      sm:text-xs sm:tracking-[0.25em]
                      lg:mb-5
                    "
                    style={{ color: motif.accent }}
                  >
                    <span>{t(`${section}.heritageLabel`)}</span>
                    <span className="h-px w-6 bg-current" />
                    <span>{String(index + 1).padStart(2, '0')}</span>
                  </div>

                  {/* Motif title. */}
                  <h3 className="
                    font-serif font-medium leading-tight
                    text-3xl sm:text-4xl md:text-5xl
                    lg:text-5xl xl:text-6xl
                  ">
                    {t(`${translationKey}.name`)}
                  </h3>

                  {/* Motif subtitle. */}
                  <p
                    className="mt-2 text-sm font-medium tracking-[0.1em] sm:mt-3 sm:text-base"
                    style={{ color: motif.accent }}
                  >
                    {t(`${translationKey}.subtitle`)}
                  </p>

                  {/* Decorative divider. */}
                  <div
                    className="my-5 h-px w-14 sm:my-7 sm:w-16"
                    style={{ backgroundColor: motif.accent }}
                  />

                  {/* Cultural description. */}
                  <p className="
                    max-w-xl text-[13px] leading-7 opacity-85
                    sm:text-base sm:leading-8
                    lg:text-[15px] xl:text-[17px]
                  ">
                    {t(`${translationKey}.description`)}
                  </p>

                  {/* Symbolic meaning. */}
                  <div className="mt-5 sm:mt-7">
                    <p
                      className="text-[9px] font-semibold tracking-[0.2em] sm:text-[10px]"
                      style={{ color: motif.accent }}
                    >
                      {t(`${section}.symbolicMeaning`)}
                    </p>

                    <p className="mt-2 font-serif text-base italic sm:text-lg">
                      {t(`${translationKey}.meaning`)}
                    </p>
                  </div>
                </div>

                {/* Right side: Original transparent PNG artwork. */}
                <div className="
                  relative flex h-[230px] w-full shrink-0
                  items-center justify-center
                  px-6 pb-7
                  sm:h-[320px] sm:px-10 sm:pb-10
                  md:h-[380px]
                  lg:h-full lg:w-auto lg:flex-1
                  lg:px-8 lg:py-10
                  xl:px-10
                ">
                  <img
                    src={motif.image}
                    alt={`${t(`${translationKey}.name`)} ceramic artwork`}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
