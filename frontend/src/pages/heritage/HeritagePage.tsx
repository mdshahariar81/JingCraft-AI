const heritageItems = [
  {
    id: 1,
    category: 'DECORATIVE ART',
    title: 'The Art of Chinese Paper',
    description:
      'Colorful decorative patterns and traditional paper art reflect the creativity, symbolism and artistic traditions deeply rooted in Chinese culture.',
    image: '/images/Heritage/pexels-hujason-27248540.jpg',
  },
  {
    id: 2,
    category: 'SYMBOL OF FORTUNE',
    title: 'The Meaning of Fu',
    description:
      'The character Fu represents happiness, prosperity and good fortune. It is widely displayed during celebrations as a symbol of blessings and hope.',
    image: '/images/Heritage/pexels-lily-lili-17626726-36692248.jpg',
  },
  {
    id: 3,
    category: 'TRADITIONAL LIGHTING',
    title: 'The Chinese Lantern',
    description:
      'Traditional lanterns illuminate festivals and celebrations, symbolizing warmth, reunion, happiness and the beauty of Chinese cultural traditions.',
    image: '/images/Heritage/pexels-marstion-3495966-8311558.jpg',
  },
  {
    id: 4,
    category: 'FESTIVAL TRADITIONS',
    title: 'Celebration in Red',
    description:
      'Red decorations, festive inscriptions and traditional ornaments create a vibrant atmosphere during important Chinese celebrations.',
    image: '/images/Heritage/pexels-matthew-jesus-468170389-30918012.jpg',
  },
  {
    id: 5,
    category: 'FESTIVAL & CELEBRATION',
    title: 'The Lantern Festival',
    description:
      'Lantern displays bring communities together and celebrate light, reunion and the continuation of cultural traditions through generations.',
    image: '/images/Heritage/pexels-nick-sokolov-31615196-7245141.jpg',
  },
  {
    id: 6,
    category: 'CULTURAL CRAFT',
    title: 'Traditional Chinese Art',
    description:
      'Traditional artistic expressions preserve the visual language, craftsmanship and cultural identity that have shaped Chinese heritage.',
    image: '/images/Heritage/pexels-zhangkaiyv-6821490.jpg',
  },
]

const artisticMotifs = [
  {
    name: 'The Dragon',
    meaning: 'Power, wisdom and prosperity',
    image: '/images/museum/motifs/dragon_vase.png',
  },
  {
    name: 'The Phoenix',
    meaning: 'Harmony, renewal and grace',
    image: '/images/museum/motifs/phoenix_motif.png',
  },
  {
    name: 'The Peony',
    meaning: 'Beauty, honor and abundance',
    image: '/images/museum/motifs/peony_motif.png',
  },
  {
    name: 'The Lotus',
    meaning: 'Purity, peace and enlightenment',
    image: '/images/museum/motifs/lotus_motif.png',
  },
]

function HeritagePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#F5F2E9] text-[#202A35]">

      {/* =================================================
          HERO SECTION
      ================================================= */}

      <section className="relative px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:px-12 lg:pb-24 lg:pt-20">
        <div className="mx-auto max-w-7xl">

          <div className="relative grid overflow-hidden rounded-2xl bg-[#193C67] shadow-[0_24px_70px_rgba(25,60,103,0.12)] lg:min-h-[510px] lg:grid-cols-[1.05fr_0.95fr]">

            {/* Hero text */}
            <div className="relative z-10 flex flex-col justify-center px-7 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20">

              <span className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E2C17C] sm:text-xs">
                <span className="h-px w-8 bg-[#D9B56C]" />
                The Art of Chinese Heritage
              </span>

              <h1 className="mt-7 max-w-xl font-serif text-5xl font-normal leading-[1.08] tracking-tight text-[#F5F2E9] sm:text-6xl lg:text-7xl">
                A Legacy of
                <span className="block italic text-[#E2C17C]">
                  Beauty & Tradition
                </span>
              </h1>

              <p className="mt-7 max-w-lg text-sm leading-7 text-[#D4DFE9] sm:text-base sm:leading-8">
                Discover the stories, symbols, craftsmanship and timeless
                traditions that have shaped the artistic identity of China.
              </p>

              <a
                href="#heritage-stories"
                className="mt-9 inline-flex w-fit items-center gap-4 rounded-md bg-[#D9B56C] px-6 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#193C67] shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#E8C77F] hover:shadow-[0_14px_30px_rgba(0,0,0,0.20)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C77F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#193C67]"
              >
                Discover the Stories
                <span aria-hidden="true">↗</span>
              </a>

              <div className="mt-12 flex items-center gap-4 text-[10px] uppercase tracking-[0.2em] text-[#AFC0D0]">
                <span>Culture</span>
                <span className="h-1 w-1 rotate-45 bg-[#D9B56C]" />
                <span>Art</span>
                <span className="h-1 w-1 rotate-45 bg-[#D9B56C]" />
                <span>Tradition</span>
              </div>
            </div>

            {/* Hero image */}
            <div className="relative min-h-[300px] overflow-hidden sm:min-h-[390px] lg:min-h-full">
              <img
                src="/images/Heritage/pottery-asian-market.jpg"
                alt="Traditional Chinese ceramic pottery collection"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102B49]/65 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#193C67]/30 lg:via-transparent lg:to-transparent" />

              <div className="absolute bottom-7 left-7 border-l border-[#E2C17C] pl-4 sm:bottom-10 sm:left-10">
                <span className="block text-[9px] uppercase tracking-[0.25em] text-[#E2C17C]">
                  Preserving the Past
                </span>
                <span className="mt-2 block font-serif text-xl text-white sm:text-2xl">
                  Inspired by Generations
                </span>
              </div>
            </div>
          </div>

          {/* Introductory statement */}
          <div className="mx-auto mt-16 max-w-3xl text-center sm:mt-20">
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A58A54]">
              A Journey Through Tradition
            </span>
            <p className="mt-5 font-serif text-2xl leading-relaxed text-[#193C67] sm:text-3xl lg:text-4xl">
              Every symbol tells a story. Every craft preserves a legacy.
            </p>
            <div className="mx-auto mt-7 h-px w-16 bg-[#B69A62]" />
          </div>
        </div>
      </section>

      {/* =================================================
          HERITAGE STORIES
      ================================================= */}

      <section
        id="heritage-stories"
        className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-7xl">

          <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 md:flex-row md:items-end">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58A54]">
                Explore the Collection · 01
              </span>
              <h2 className="mt-4 font-serif text-3xl text-[#193C67] sm:text-4xl lg:text-5xl">
                Stories in Ceramic
              </h2>
            </div>
            <p className="max-w-md text-sm leading-7 text-[#747B84]">
              Explore the artistic expressions, decorative traditions and
              cultural stories that connect generations.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:gap-x-10 lg:gap-y-16">

            {heritageItems.slice(0, 4).map((item, index) => (
              <article key={item.id} className="group min-w-0">

                <div className="relative overflow-hidden rounded-xl bg-[#EAE4D6]">
                  <div className="relative aspect-[5/4]">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#102B49]/45 via-transparent to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-80" />

                    <span className="absolute bottom-5 left-5 font-serif text-4xl text-white/90">
                      0{index + 1}
                    </span>

                    <span className="absolute bottom-5 right-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 text-white transition-all duration-300 group-hover:border-[#E2C17C] group-hover:bg-[#E2C17C] group-hover:text-[#193C67]">
                      ↗
                    </span>
                  </div>
                </div>

                <div className="px-1 pt-6">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#A58A54] sm:text-[10px]">
                    {item.category}
                  </span>

                  <h3 className="mt-3 font-serif text-2xl leading-snug text-[#193C67] transition-colors duration-300 group-hover:text-[#A58A54] sm:text-3xl">
                    {item.title}
                  </h3>

                  <p className="mt-3 max-w-xl text-sm leading-7 text-[#747B84]">
                    {item.description}
                  </p>

                  <div className="mt-5 h-px w-full bg-[#DCD5C6] transition-colors group-hover:bg-[#B69A62]" />
                </div>
              </article>
            ))}

          </div>
        </div>
      </section>

      {/* =================================================
          CULTURAL SYMBOLS & TRADITIONS
      ================================================= */}

      <section className="bg-[#EDE7DA] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10 max-w-3xl sm:mb-14">
            <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58A54]">
              Beyond Ceramic Art · 02
            </span>
            <h2 className="mt-4 font-serif text-3xl leading-tight text-[#193C67] sm:text-4xl lg:text-5xl">
              Cultural Symbols & Traditions
            </h2>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-[#747B84] sm:text-base sm:leading-8">
              Discover the celebrations, symbols and traditional crafts
              that reflect the spirit and cultural identity of China.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-7 lg:grid-cols-2 lg:gap-10">
            {heritageItems.slice(4, 6).map((item, index) => (
              <article
                key={item.id}
                className="group grid overflow-hidden rounded-xl bg-[#F8F5ED] shadow-[0_10px_35px_rgba(25,60,103,0.05)] sm:grid-cols-[0.95fr_1.05fr]"
              >
                <div className="relative min-h-[260px] overflow-hidden sm:min-h-[340px]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-9">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A58A54]">
                    {item.category}
                  </span>

                  <span className="mt-5 font-serif text-4xl text-[#D7C9AB]">
                    0{index + 5}
                  </span>

                  <h3 className="mt-3 font-serif text-2xl leading-snug text-[#193C67] sm:text-3xl">
                    {item.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-[#747B84]">
                    {item.description}
                  </p>

                  <div className="mt-7 h-px w-12 bg-[#B69A62]" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================
          CHINESE ARTISTIC MOTIFS
      ================================================= */}

      <section className="relative overflow-hidden bg-[#102B49] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-white/10" />

        <div className="relative mx-auto max-w-7xl">

          <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-16">
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E2C17C]">
              The Language of Art · 03
            </span>
            <h2 className="mt-5 font-serif text-3xl text-[#F5F2E9] sm:text-4xl lg:text-5xl">
              Chinese Artistic Motifs
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#C2CFDA] sm:text-base sm:leading-8">
              Discover the timeless symbols found in Chinese decorative
              arts and their meanings across generations.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
            {artisticMotifs.map((motif, index) => (
              <article
                key={motif.name}
                className="group flex min-w-0 flex-col items-center rounded-xl border border-white/10 bg-white/[0.04] px-3 py-6 text-center transition-all duration-500 hover:-translate-y-2 hover:border-[#D9B56C]/60 hover:bg-white/[0.08] sm:px-5 sm:py-8"
              >
                <div className="flex h-32 w-full items-center justify-center sm:h-40">
                  <img
                    src={motif.image}
                    alt={motif.name}
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110"
                  />
                </div>

                <span className="mt-5 text-[9px] uppercase tracking-[0.2em] text-[#D9B56C]">
                  Symbol 0{index + 1}
                </span>

                <h3 className="mt-2 font-serif text-lg text-[#F5F2E9] sm:text-2xl">
                  {motif.name}
                </h3>

                <p className="mt-2 text-xs leading-6 text-[#B8C6D3]">
                  {motif.meaning}
                </p>
              </article>
            ))}
          </div>

        </div>
      </section>

      {/* =================================================
          CERAMIC CRAFT & CLOSING
      ================================================= */}

      <section className="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-7xl">

          <div className="grid overflow-hidden rounded-2xl border border-[#E0D8C9] bg-[#FAF8F2] md:grid-cols-2">

            <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58A54]">
                The Beauty of Craftsmanship · 04
              </span>

              <h2 className="mt-5 font-serif text-3xl leading-tight text-[#193C67] sm:text-4xl lg:text-5xl">
                Art Shaped by Time
              </h2>

              <p className="mt-6 text-sm leading-7 text-[#747B84] sm:text-base sm:leading-8">
                From delicate porcelain vessels to intricate decorative
                patterns, Chinese ceramic craftsmanship reflects centuries
                of creativity, patience and artistic excellence.
              </p>

              <a
                href="/museum"
                className="mt-8 inline-flex w-fit items-center gap-3 rounded-md bg-[#193C67] px-6 py-4 text-xs font-bold uppercase tracking-[0.13em] text-[#F5F2E9] shadow-[0_8px_22px_rgba(25,60,103,0.16)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#A58A54] hover:text-white hover:shadow-[0_14px_28px_rgba(25,60,103,0.20)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B69A62] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2E9]"
              >
                Explore the Virtual Museum
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="grid min-h-[320px] grid-cols-2 bg-[#EDE7DA]">
              <div className="relative overflow-hidden">
                <img
                  src="/images/Heritage/traditional chinese ceramic bowl.png"
                  alt="Traditional Chinese porcelain bowls"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-contain p-5 transition-transform duration-700 hover:scale-105 sm:p-8"
                />
              </div>

              <div className="relative overflow-hidden bg-[#E5DDCE]">
                <img
                  src="/images/Heritage/—Pngtree—traditional ceramic chinese teapot_16448060.png"
                  alt="Traditional Chinese ceramic teapot"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-contain p-5 transition-transform duration-700 hover:scale-105 sm:p-8"
                />
              </div>
            </div>

          </div>

          <div className="py-16 text-center sm:py-20">
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A58A54]">
              A Heritage Worth Preserving
            </span>
            <h2 className="mx-auto mt-5 max-w-3xl font-serif text-3xl leading-tight text-[#193C67] sm:text-4xl lg:text-5xl">
              Where Every Artwork Holds a Story.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#747B84]">
              Explore the beauty of Chinese ceramic heritage and discover
              the inspiration behind every timeless creation.
            </p>
            <a
              href="/museum"
              className="mt-8 inline-flex items-center gap-3 rounded-md bg-[#D9B56C] px-7 py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#193C67] shadow-[0_8px_24px_rgba(25,60,103,0.14)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#E8C77F] hover:shadow-[0_14px_30px_rgba(25,60,103,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#193C67] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2E9]"
            >
              Visit Virtual Museum
              <span aria-hidden="true">↗</span>
            </a>
          </div>

        </div>
      </section>

    </main>
  )
}

export default HeritagePage
