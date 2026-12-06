import { Outlet } from 'react-router-dom'
import Navbar from '../Navbar'
import Footer from '../Footer'

/**
 * Shared authentication layout.
 * Desktop: Form left, heritage image right.
 * Mobile and tablet: Heritage image first, form below.
 */
function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5EF]">

      {/* Website navigation */}
      <Navbar />

      <main className="flex flex-1 flex-col lg:grid lg:grid-cols-2">

        {/* RIGHT ON MOBILE: Heritage image at the top */}
        <section className="relative order-1 h-[210px] overflow-hidden bg-[#14283B] sm:h-[280px] lg:order-2 lg:h-auto lg:min-h-[680px]">

          <img
            src="/images/login%20page%20image/login.png"
            alt="Traditional Chinese landscape with cherry blossoms and a peaceful pavilion"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#10243A]/65 via-[#10243A]/10 to-transparent" />

          {/* Image caption */}
          <div className="absolute bottom-5 left-6 right-6 sm:bottom-8 sm:left-10 lg:bottom-14 lg:left-12 xl:left-16">
            <span className="mb-2 block text-[9px] font-semibold uppercase tracking-[0.25em] text-[#E6C995] sm:text-[10px]">
              Digital Ceramic Heritage
            </span>

            <h2 className="font-serif text-2xl leading-tight text-white sm:text-3xl lg:text-4xl xl:text-5xl">
              Inspired by Tradition.
              <span className="mt-1 block text-[#E6C995]">
                Designed for Tomorrow.
              </span>
            </h2>

            <p className="mt-3 hidden max-w-[400px] text-sm leading-7 text-white/80 sm:block">
              Discover the timeless beauty of Chinese ceramics
              and explore a new world of digital creativity.
            </p>
          </div>
        </section>

        {/* LEFT ON DESKTOP: Authentication form */}
        <section className="relative order-2 flex flex-1 items-center justify-center px-5 py-12 sm:px-10 sm:py-14 lg:order-1 lg:min-h-[680px] lg:px-12 xl:px-20">

          <div className="w-full max-w-[440px]">
            <Outlet />
          </div>

        </section>

      </main>

      {/* Existing website footer */}
      <Footer />

    </div>
  )
}

export default AuthLayout
