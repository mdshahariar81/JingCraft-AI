
const heritageItems = [
  {
    id: 1,
    category: 'CERAMIC CULTURE',
    title: 'The World of Chinese Pottery',
    description:
      'Explore the rich traditions of Chinese ceramic culture, where everyday objects became expressions of craftsmanship, history and artistic identity.',
    image: '/images/Heritage/pottery-asian-market.jpg',
    imageClass: 'aspect-[4/3]',
  },
  {
    id: 2,
    category: 'TRADITIONAL CRAFT',
    title: 'The Art of the Ceramic Bowl',
    description:
      'Discover the refined forms, delicate glaze and subtle decorative details that make traditional Chinese ceramic bowls timeless works of art.',
    image: '/images/Heritage/traditional chinese ceramic bowl.png',
    imageClass: 'aspect-[4/3]',
  },
  {
    id: 3,
    category: 'ART & CRAFTSMANSHIP',
    title: 'The Elegance of the Teapot',
    description:
      'Traditional ceramic teapots reflect the harmony between practical design, artistic expression and the cultural significance of tea.',
    image:
      '/images/Heritage/—Pngtree—traditional ceramic chinese teapot_16448060.png',
    imageClass: 'aspect-[4/3]',
  },
  {
    id: 4,
    category: 'HERITAGE COLLECTION',
    title: 'Treasures of the Past',
    description:
      'From decorative vessels to treasured artifacts, ceramics preserve stories of ancient craftsmanship, trade and cultural exchange.',
    image: '/images/Heritage/arrangement-antiques-market-objects.jpg',
    imageClass: 'aspect-[4/3]',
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

      <section className="px-5 pb-20 sm:px-8 sm:pb-24 lg:px-12 lg:pb-28">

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

          {/* Responsive gallery */}

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-7 lg:gap-10">

            {heritageItems.map((item) => (

              <article
                key={item.id}
                className="group min-w-0"
              >

                {/* Image */}

                <div className="relative overflow-hidden bg-[#EAE4D6]">

                  <div className={`relative ${item.imageClass}`}>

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

    </main>
  )
}

export default HeritagePage
