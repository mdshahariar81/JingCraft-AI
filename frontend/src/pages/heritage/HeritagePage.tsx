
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

function HeritagePage() {
  return (
    <main className="min-h-screen bg-[#F5F2E9] text-[#202A35]">

      {/* =================================================
          HERO SECTION
      ================================================= */}

      <section className="px-5 pb-10 pt-16 sm:px-8 sm:pb-14 sm:pt-20 lg:pb-16 lg:pt-24">
        <div className="mx-auto max-w-5xl text-center">

          <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#B69A62] sm:text-xs">
            A Journey Through Tradition
          </span>

          <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight text-[#193C67] sm:text-5xl md:text-6xl lg:text-7xl">
            Cultural Heritage
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#747B84] sm:text-base sm:leading-8">
            Discover the stories, craftsmanship and traditions
            behind the timeless beauty of Chinese ceramics.
          </p>

        </div>
      </section>

      {/* =================================================
          HERITAGE COLLECTION
      ================================================= */}

      <section className="px-5 pb-16 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24">

        <div className="mx-auto max-w-7xl">

          {/* Section heading */}

          <div className="mb-8 sm:mb-12">

            <span className="text-[10px] uppercase tracking-[0.2em] text-[#B69A62] sm:text-xs">
              Explore the Collection
            </span>

            <h2 className="mt-3 font-serif text-2xl text-[#193C67] sm:text-3xl md:text-4xl">
              Stories in Ceramic
            </h2>

          </div>

          {/* Responsive ceramic gallery */}

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-7 lg:gap-10">

            {heritageItems.slice(0, 4).map((item) => (

              <article
                key={item.id}
                className="group min-w-0"
              >

                {/* Image */}

                <div className="relative overflow-hidden bg-[#EAE4D6]">

                  <div className="relative aspect-[4/3]">

                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />

                  </div>

                </div>

                {/* Content */}

                <div className="pt-5 sm:pt-6">

                  <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#B69A62] sm:text-[10px]">
                    {item.category}
                  </span>

                  <h3 className="mt-2 font-serif text-xl leading-snug text-[#193C67] sm:text-2xl md:text-3xl">
                    {item.title}
                  </h3>

                  <p className="mt-3 max-w-xl text-sm leading-6 text-[#747B84] sm:text-[15px] sm:leading-7">
                    {item.description}
                  </p>

                </div>

              </article>

            ))}

          </div>

        </div>

      </section>

      {/* =================================================
          CULTURAL SYMBOLS & TRADITIONS
      ================================================= */}

      <section className="border-t border-[#DCD5C6] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">

        <div className="mx-auto max-w-7xl">

          {/* Section introduction */}

          <div className="mb-10 max-w-3xl sm:mb-14">

            <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#B69A62] sm:text-xs">
              Beyond Ceramic Art
            </span>

            <h2 className="mt-4 font-serif text-3xl leading-tight text-[#193C67] sm:text-4xl md:text-5xl">
              Cultural Symbols & Traditions
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#747B84] sm:text-base sm:leading-8">
              Explore the symbols, celebrations and artistic
              traditions that reflect the spirit and cultural
              identity of China.
            </p>

          </div>

          {/* Responsive cultural gallery */}

          <div className="grid grid-cols-1 gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12">

            {heritageItems.slice(4, 6).map((item) => (

              <article
                key={item.id}
                className="group min-w-0"
              >

                {/* Image */}

                <div className="relative overflow-hidden bg-[#EAE4D6]">

                  <div className="relative aspect-[4/5]">

                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      draggable={false}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />

                  </div>

                </div>

                {/* Content */}

                <div className="pt-5 sm:pt-6">

                  <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#B69A62] sm:text-[10px]">
                    {item.category}
                  </span>

                  <h3 className="mt-2 font-serif text-xl leading-snug text-[#193C67] sm:text-2xl">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-[#747B84] sm:text-[15px] sm:leading-7">
                    {item.description}
                  </p>

                </div>

              </article>

            ))}

          </div>

        </div>

      </section>

    </main>
  )
}

export default HeritagePage
