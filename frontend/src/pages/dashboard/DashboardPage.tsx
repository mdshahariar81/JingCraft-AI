
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Clock3,
  FolderOpen,
  ImagePlus,
  Palette,
  Plus,
  Sparkles,
  WandSparkles,
  ArrowUpRight,
} from 'lucide-react'

import { useAuth } from '../../contexts/AuthContext'

/**
 * Personal creative dashboard for authenticated users.
 * Statistics and recent designs will be connected to the
 * verified backend API in a later integration phase.
 */
function DashboardPage() {
  const { user } = useAuth()

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Designer'

  const stats = [
    {
      label: 'Total Designs',
      value: '0',
      description: 'Your saved ceramic creations',
      icon: Palette,
      accent: 'from-[#E8DCC5] to-[#F7F1E6]',
    },
    {
      label: 'Recent Projects',
      value: '0',
      description: 'Projects you recently worked on',
      icon: Clock3,
      accent: 'from-[#DCE7F0] to-[#F0F4F8]',
    },
    {
      label: 'Saved Designs',
      value: '0',
      description: 'Your personal design collection',
      icon: FolderOpen,
      accent: 'from-[#E0E9DF] to-[#F1F5EF]',
    },
  ]

  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F5EF]">
      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">

        {/* Welcome Section */}
        <section className="mb-12 flex flex-col justify-between gap-7 lg:mb-14 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#DCCBAA]/60 bg-[#F1EBDD] px-3.5 py-2 text-[#967342]">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                Your Creative Workspace
              </span>
            </div>

            <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-[#193C67] sm:text-4xl lg:text-[46px]">
              Welcome back, {firstName}.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#77746C] sm:text-[15px]">
              Continue exploring the beauty of Chinese ceramic art
              and bring your creative ideas to life.
            </p>
          </div>

          <Link
            to="/design-studio"
            className="group inline-flex w-fit items-center justify-center gap-3 rounded-xl bg-[#193C67] px-6 py-3.5 text-sm font-semibold !text-white shadow-[0_8px_20px_rgba(25,60,103,0.16)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#244D7D] hover:!text-white hover:shadow-[0_14px_28px_rgba(25,60,103,0.22)] active:translate-y-0"
          >
            <span className="flex size-7 items-center justify-center rounded-lg bg-white/10 transition-colors group-hover:bg-white/20">
              <Plus size={17} />
            </span>
            Create New Design
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </section>

        {/* Overview Statistics */}
        <section className="mb-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17B49]">
                Your Activity
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#193C67]">
                Your Overview
              </h2>
              <p className="mt-1.5 text-xs text-[#898579]">
                A quick look at your creative activity.
              </p>
            </div>

            <span className="hidden rounded-full border border-[#E5DFD3] bg-white/70 px-3 py-1.5 text-[11px] text-[#898579] sm:inline-flex">
              Personal Dashboard
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat, index) => {
              const Icon = stat.icon

              return (
                <article
                  key={stat.label}
                  className="group relative overflow-hidden rounded-2xl border border-[#E8E2D7] bg-white p-6 shadow-[0_3px_12px_rgba(43,48,56,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#CDBB9D] hover:shadow-[0_16px_35px_rgba(43,48,56,0.09)] sm:p-7"
                >
                  {/* Subtle decorative background */}
                  <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-[#F8F6F0] opacity-0 transition-all duration-500 group-hover:scale-150 group-hover:opacity-100" />

                  <div className="relative z-10 flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#77746C]">
                        {stat.label}
                      </p>

                      <p className="mt-5 font-serif text-4xl font-semibold tracking-tight text-[#193C67]">
                        {stat.value}
                      </p>
                    </div>

                    <div className={`flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.accent} text-[#967342] transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                      <Icon size={22} strokeWidth={1.7} />
                    </div>
                  </div>

                  <div className="relative z-10 mt-6 flex items-center justify-between border-t border-[#F0EDE6] pt-4">
                    <p className="text-xs text-[#969084]">
                      {stat.description}
                    </p>
                    <span className="text-xs font-medium text-[#B49A70]">
                      0{index + 1}
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        {/* AI Design Studio Banner */}
        <section className="group relative mb-14 overflow-hidden rounded-[26px] bg-gradient-to-br from-[#193C67] via-[#204775] to-[#102F54] shadow-[0_18px_45px_rgba(25,60,103,0.15)]">
          {/* Decorative ceramic-inspired circles */}
          <div className="pointer-events-none absolute -right-24 -top-36 size-[440px] rounded-full border border-white/[0.09] transition-transform duration-1000 group-hover:rotate-12" />
          <div className="pointer-events-none absolute -right-12 -top-24 size-[340px] rounded-full border border-white/[0.10]" />
          <div className="pointer-events-none absolute right-12 top-12 size-40 rounded-full border border-[#DCC69A]/20" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-40 w-1/2 bg-gradient-to-l from-[#DCC69A]/[0.07] to-transparent" />

          <div className="relative z-10 grid items-center gap-10 px-7 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1fr_auto] lg:px-14 lg:py-14">
            <div className="max-w-2xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] px-3.5 py-2 text-[#E8D5A8] backdrop-blur-sm">
                <WandSparkles size={14} />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                  AI Powered Creativity
                </span>
              </div>

              <h2 className="font-serif text-3xl font-semibold leading-[1.2] tracking-tight text-white sm:text-4xl lg:text-[42px]">
                Turn Your Inspiration
                <br className="hidden sm:block" />
                Into Ceramic Art.
              </h2>

              <p className="mt-5 max-w-lg text-sm leading-7 text-white/65 sm:text-[15px]">
                Explore traditional Chinese motifs, discover artistic
                possibilities and experiment with your own ceramic designs.
              </p>

              <Link
                to="/design-studio"
                className="group/button mt-8 inline-flex items-center gap-3 rounded-xl bg-[#E8D5A8] px-6 py-3.5 text-sm font-semibold text-[#193C67] shadow-lg shadow-black/10 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl active:translate-y-0"
              >
                Explore Design Studio
                <ArrowRight size={17} className="transition-transform duration-300 group-hover/button:translate-x-1" />
              </Link>
            </div>

            {/* Decorative visual element */}
            <div className="relative mx-auto hidden size-52 items-center justify-center lg:flex">
              <div className="absolute inset-0 rounded-full border border-white/15" />
              <div className="absolute inset-5 rounded-full border border-[#E8D5A8]/30" />
              <div className="absolute inset-10 rounded-full bg-white/[0.04] backdrop-blur-sm" />

              <div className="relative flex size-24 items-center justify-center rounded-full border border-[#E8D5A8]/40 bg-[#E8D5A8]/10 text-[#E8D5A8] shadow-[0_0_50px_rgba(232,213,168,0.12)]">
                <Palette size={42} strokeWidth={1.1} />
              </div>

              <Sparkles className="absolute right-5 top-7 text-[#E8D5A8]" size={18} />
              <Sparkles className="absolute bottom-8 left-5 text-white/60" size={13} />
            </div>
          </div>
        </section>

        {/* Recent Designs */}
        <section className="mb-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17B49]">
                Your Collection
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#193C67]">
                Recent Designs
              </h2>
              <p className="mt-1.5 text-xs text-[#898579]">
                Your latest ceramic design projects.
              </p>
            </div>

            <Link
              to="/design-studio"
              className="group hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#193C67] transition-colors hover:bg-[#EDE9DF] hover:text-[#A17B49] sm:inline-flex"
            >
              Open Studio
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="group rounded-2xl border border-dashed border-[#D8D0C1] bg-white/65 px-5 py-12 text-center transition-all duration-300 hover:border-[#BBA47C] hover:bg-white/90 sm:py-16">
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3EFE5] to-[#EAE4D6] text-[#A17B49] transition-transform duration-300 group-hover:scale-110">
              <ImagePlus size={28} strokeWidth={1.5} />
            </div>

            <h3 className="font-serif text-xl font-semibold text-[#193C67]">
              Your creative journey starts here
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#898579]">
              You haven't saved any designs yet. Start creating
              your first ceramic artwork in the AI Design Studio.
            </p>

            <Link
              to="/design-studio"
              className="group/button mt-7 inline-flex items-center gap-2 rounded-xl border border-[#193C67]/20 bg-white px-5 py-3 text-sm font-semibold text-[#193C67] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#193C67] hover:bg-[#193C67] hover:text-white hover:shadow-md"
            >
              Start Your First Design
              <ArrowRight size={16} className="transition-transform duration-300 group-hover/button:translate-x-1" />
            </Link>
          </div>
        </section>

        {/* Account Information */}
        <section className="flex flex-col gap-5 rounded-2xl border border-[#E8E2D7] bg-white p-5 shadow-[0_3px_12px_rgba(43,48,56,0.035)] transition-shadow duration-300 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#193C67] to-[#315C87] font-serif text-lg font-semibold text-white shadow-md shadow-[#193C67]/15">
              {user?.name?.trim().charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A17B49]">
                Your Account
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-[#193C67]">
                {user?.name || 'JingCraft Designer'}
              </p>
              <p className="mt-0.5 truncate text-xs text-[#898579]">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl bg-[#F3F5EF] px-4 py-3 sm:bg-transparent sm:px-0 sm:py-0">
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-50" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-medium text-[#71816A]">
              Your account is active
            </span>
          </div>
        </section>

      </div>
    </main>
  )
}

export default DashboardPage
