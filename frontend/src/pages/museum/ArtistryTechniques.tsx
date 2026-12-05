
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  Flame,
  Droplets,
  Pencil,
  RotateCcw,
  Sparkles,
} from 'lucide-react'

// ==========================================
// TECHNIQUE CARD CONFIGURATION
// ==========================================

const techniques = [
  {
    key: 'shaping',
    image: '/images/craft/ceramic-shaping.png',
    icon: RotateCcw,
  },
  {
    key: 'painting',
    image: '/images/craft/hand-painting.png',
    icon: Pencil,
  },
  {
    key: 'glazing',
    image: '/images/craft/glazing.png',
    icon: Droplets,
  },
  {
    key: 'firing',
    image: '/images/craft/kiln-firing.png',
    icon: Flame,
  },
]

// ==========================================
// ARTISTRY & TECHNIQUES SECTION
// ==========================================

export default function ArtistryTechniques() {
  const { t } = useTranslation()

  return (
    <section
      id="artistry-techniques"
      className="relative isolate overflow-hidden bg-[#F8F5EF] px-5 py-20 text-[#102C46] sm:px-8 sm:py-24 lg:px-16 lg:py-28"
    >
      {/* Background artwork */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 -z-20 h-[42%] bg-no-repeat sm:h-[38%] lg:h-[32%]"
        style={{
          backgroundImage: "url('/images/museum/artistry-background.png')",
          backgroundPosition: 'center bottom',
          backgroundSize: 'cover',
        }}
      />

      {/* Background blending layer */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 -z-10 h-[42%] bg-gradient-to-t from-transparent via-[#FAF8F3]/10 to-[#FAF8F3]/80 sm:h-[38%] lg:h-[32%]" />

      {/* Animated decorative glow */}
      <motion.div
        className="pointer-events-none absolute right-[8%] top-[12%] h-40 w-40 rounded-full bg-[#D9A441]/10 blur-3xl sm:h-60 sm:w-60"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.25, 0.5, 0.25],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      <div className="relative mx-auto max-w-[1440px]">
        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8 }}
          className="mx-auto mb-12 max-w-3xl text-center sm:mb-16"
        >
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="h-px w-8 bg-[#C58B32]" />

            <span className="text-[10px] font-semibold tracking-[0.25em] text-[#9C6C22] sm:text-xs">
              {t('museumPage.artistryTechniques.eyebrow')}
            </span>

            <span className="h-px w-8 bg-[#C58B32]" />
          </div>

          <h2 className="font-serif text-3xl leading-tight tracking-tight sm:text-4xl md:text-5xl lg:text-6xl">
            {t('museumPage.artistryTechniques.titleLineOne')}

            <span className="mt-2 block">
              {t('museumPage.artistryTechniques.titleLineTwo')}
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#526477] sm:mt-6 sm:text-base sm:leading-8">
            {t('museumPage.artistryTechniques.description')}
          </p>

          {/* Decorative divider */}
          <div className="mx-auto mt-7 flex items-center justify-center">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#D9A441]" />

            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 18,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="mx-3"
            >
              <Sparkles
                size={18}
                strokeWidth={1.3}
                className="text-[#C58B32]"
              />
            </motion.div>

            <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#D9A441]" />
          </div>
        </motion.div>

        {/* Technique cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
          {techniques.map((technique, index) => {
            const Icon = technique.icon
            const translationKey = `museumPage.artistryTechniques.items.${technique.key}`

            return (
              <motion.article
                key={technique.key}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.12,
                }}
                whileHover={{ y: -4 }}
                className="group overflow-hidden rounded-2xl border border-[#DCC9A8]/70 bg-[#FFFCF7]/70 shadow-[0_8px_30px_rgba(28,48,65,0.06)] backdrop-blur-[3px] transition-colors duration-300 hover:bg-[#FFFCF7]/90 sm:rounded-[22px]"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2">
                  {/* Technique image */}
                  <div className="relative min-h-[230px] overflow-hidden sm:min-h-[280px] lg:min-h-[310px]">
                    <motion.img
                      src={technique.image}
                      alt={t(`${translationKey}.title`)}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover"
                      whileHover={{ scale: 1.07 }}
                      transition={{ duration: 0.7 }}
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#102C46]/20 to-transparent" />
                  </div>

                  {/* Technique content */}
                  <div className="relative flex flex-col justify-center p-5 sm:p-6 lg:p-7">
                    {/* Technique icon */}
                    <motion.div
                      whileHover={{ rotate: 8, scale: 1.05 }}
                      className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#D9A441]/30 bg-[#F8EEDC]"
                    >
                      <Icon
                        size={21}
                        strokeWidth={1.5}
                        className="text-[#B77C27]"
                      />
                    </motion.div>

                    <h3 className="font-serif text-2xl sm:text-2xl lg:text-3xl">
                      {t(`${translationKey}.title`)}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-[#526477]">
                      {t(`${translationKey}.description`)}
                    </p>

                    <div className="mt-5 h-px w-full bg-[#E5D6BD]" />

                    {/* Discover label */}
                    <div className="mt-4 flex items-center gap-2 text-sm font-medium text-[#102C46]">
                      <span className="transition-colors group-hover:text-[#B77C27]">
                        {t('museumPage.artistryTechniques.discoverButton')}
                      </span>

                      <ArrowRight
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </div>

                    {/* Decorative corner */}
                    <div className="pointer-events-none absolute bottom-0 right-0 h-14 w-14 opacity-30">
                      <svg
                        viewBox="0 0 100 100"
                        fill="none"
                        className="h-full w-full"
                      >
                        <path
                          d="M100 100 C100 50 50 100 100 50 C50 50 100 0 50 100"
                          stroke="#D9A441"
                          strokeWidth="1.2"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>

        {/* Closing statement */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="mt-12 text-center sm:mt-16"
        >
          <p className="font-serif text-lg italic text-[#9C6C22] sm:text-xl md:text-2xl">
            {t('museumPage.artistryTechniques.closing')}
          </p>
        </motion.div>
      </div>
    </section>
  )
}
