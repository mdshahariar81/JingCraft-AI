import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'

// Collection images remain unchanged.
// All visible text is loaded from translation files.
const collections = [
  {
    key: 'blueWhite',
    image: '/images/museum/blue-white.jpg',
  },
  {
    key: 'tangSancai',
    image: '/images/museum/tang-sancai.jpg',
  },
  {
    key: 'familleRose',
    image: '/images/museum/famille-rose.jpg',
  },
]

export default function CuratedCollections() {
  const carouselRef = useRef<HTMLDivElement>(null)
  const { t } = useTranslation()

  const scroll = (direction: 'left' | 'right') => {
    carouselRef.current?.scrollBy({
      left: direction === 'right' ? 400 : -400,
      behavior: 'smooth',
    })
  }

  return (
    <section
      id="curated-collections"
      className="bg-[#0B1F33] pb-20 pt-14 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20"
    >
      <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">

        {/* Section Header */}
        <div className="mb-10 flex flex-col items-center gap-7 text-center sm:mb-12 lg:mb-14">

          <div className="mx-auto max-w-3xl">
            <h2 className="font-serif text-3xl font-normal leading-tight tracking-tight text-[#F5F2E9] sm:text-5xl lg:text-6xl">
              {t('museumPage.curatedCollections.title')}
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#A6B4C2] sm:mt-5 sm:text-base sm:leading-8">
              {t('museumPage.curatedCollections.description')}
            </p>
          </div>

          {/* Carousel Navigation */}
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scroll('left')}
              aria-label={t('museumPage.curatedCollections.previous')}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-[#F5F2E9] transition-all duration-300 hover:border-[#D9A441] hover:bg-[#D9A441] hover:text-[#0B1F33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A441]"
            >
              <ArrowLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() => scroll('right')}
              aria-label={t('museumPage.curatedCollections.next')}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-[#F5F2E9] transition-all duration-300 hover:border-[#D9A441] hover:bg-[#D9A441] hover:text-[#0B1F33] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A441]"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Collection Carousel */}
        <div
          ref={carouselRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-3 scrollbar-hide sm:gap-6"
        >
          {collections.map((collection) => (
            <article
              key={collection.key}
              className="group min-w-[85%] snap-start overflow-hidden rounded-xl border border-white/[0.07] bg-[#10263C] sm:min-w-[48%] lg:min-w-[calc(33.333%-16px)]"
            >
              {/* Collection Image */}
              <div className="relative aspect-[4/3] overflow-hidden bg-[#142A40]">
                <img
                  src={collection.image}
                  alt={t(`museumPage.curatedCollections.items.${collection.key}.title`)}
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              {/* Collection Information */}
              <div className="flex min-h-[220px] flex-col justify-between p-6 sm:p-7">
                <div>
                  <h3 className="font-serif text-2xl font-normal leading-snug text-[#F5F2E9] sm:text-3xl">
                    {t(`museumPage.curatedCollections.items.${collection.key}.title`)}
                  </h3>

                  <p className="mt-4 max-w-sm text-sm leading-7 text-[#A6B4C2]">
                    {t(`museumPage.curatedCollections.items.${collection.key}.description`)}
                  </p>
                </div>

                {/* Explore Button */}
                <a
                  href="#artistry-techniques"
                  className="group/link mt-7 inline-flex w-fit items-center gap-3 rounded-md bg-[#D9A441] px-5 py-3 text-sm font-semibold tracking-wide text-[#0B1F33] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#E8BB65] hover:shadow-[0_8px_24px_rgba(217,164,65,0.20)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8BB65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#10263C]"
                >
                  <span>
                    {t('museumPage.curatedCollections.exploreButton')}
                  </span>

                  <ArrowUpRight
                    size={17}
                    className="transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1"
                  />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
