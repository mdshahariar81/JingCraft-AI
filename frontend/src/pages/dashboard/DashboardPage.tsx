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
    },
    {
      label: 'Recent Projects',
      value: '0',
      description: 'Projects you recently worked on',
      icon: Clock3,
    },
    {
      label: 'Saved Designs',
      value: '0',
      description: 'Your personal design collection',
      icon: FolderOpen,
    },
  ]

  return (
    <div className="min-h-screen bg-[#F7F5EF]">
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">

        {/* Welcome Section */}
        <section className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[#A17B49]">
              <Sparkles size={15} />
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em]">
                Your Creative Workspace
              </span>
            </div>

            <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#193C67] sm:text-4xl lg:text-[42px]">
              Welcome back, {firstName}.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#77746C]">
              Continue exploring the beauty of Chinese ceramic art
              and bring your creative ideas to life.
            </p>
          </div>

          <Link
            to="/design-studio"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#193C67] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#244D7D]"
          >
            <Plus size={17} />
            Create New Design
          </Link>
        </section>

        {/* Overview Statistics */}
        <section className="mb-12">
          <div className="mb-5">
            <h2 className="font-serif text-xl font-semibold text-[#193C67]">
              Your Overview
            </h2>
            <p className="mt-1 text-xs text-[#898579]">
              A quick look at your creative activity.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon

              return (
                <article
                  key={stat.label}
                  className="rounded-xl border border-[#E7E1D5] bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-[#77746C]">
                        {stat.label}
                      </p>
                      <p className="mt-4 font-serif text-3xl font-semibold text-[#193C67]">
                        {stat.value}
                      </p>
                    </div>

                    <div className="flex size-11 items-center justify-center rounded-xl bg-[#F3F0E8] text-[#A17B49]">
                      <Icon size={21} strokeWidth={1.7} />
                    </div>
                  </div>

                  <p className="mt-4 text-xs text-[#969084]">
                    {stat.description}
                  </p>
                </article>
              )
            })}
          </div>
        </section>

        {/* AI Design Studio Banner */}
        <section className="relative mb-12 overflow-hidden rounded-2xl bg-[#193C67] px-6 py-9 sm:px-10 sm:py-12 lg:px-14">
          <div className="pointer-events-none absolute -right-12 -top-24 size-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-2 -top-14 size-60 rounded-full border border-white/10" />

          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E8D5A8]">
              <WandSparkles size={13} />
              AI Powered Creativity
            </div>

            <h2 className="font-serif text-2xl font-semibold leading-tight text-white sm:text-3xl lg:text-4xl">
              Turn Your Inspiration
              <br />
              Into Ceramic Art.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-white/70">
              Explore traditional Chinese motifs, discover artistic
              possibilities and experiment with your own ceramic designs.
            </p>

            <Link
              to="/design-studio"
              className="mt-7 inline-flex items-center gap-3 rounded-lg bg-[#E8D5A8] px-5 py-3 text-sm font-semibold text-[#193C67] transition-colors hover:bg-white"
            >
              Explore Design Studio
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* Recent Designs */}
        <section className="mb-12">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#193C67]">
                Recent Designs
              </h2>
              <p className="mt-1 text-xs text-[#898579]">
                Your latest ceramic design projects.
              </p>
            </div>

            <Link
              to="/design-studio"
              className="hidden items-center gap-2 text-sm font-medium text-[#193C67] transition-colors hover:text-[#A17B49] sm:inline-flex"
            >
              Open Studio
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="rounded-xl border border-dashed border-[#D8D0C1] bg-white/70 px-5 py-12 text-center sm:py-16">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-[#F2EFE7] text-[#A17B49]">
              <ImagePlus size={25} strokeWidth={1.6} />
            </div>

            <h3 className="font-serif text-lg font-semibold text-[#193C67]">
              Your creative journey starts here
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#898579]">
              You haven't saved any designs yet. Start creating
              your first ceramic artwork in the AI Design Studio.
            </p>

            <Link
              to="/design-studio"
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#193C67]/25 px-5 py-2.5 text-sm font-semibold text-[#193C67] transition-colors hover:bg-[#F2F5F8]"
            >
              Start Your First Design
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* Account Information */}
        <section className="rounded-xl border border-[#E7E1D5] bg-white p-5 sm:flex sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#193C67] text-sm font-semibold text-white">
              {user?.name?.trim().charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#193C67]">
                {user?.name || 'JingCraft Designer'}
              </p>
              <p className="truncate text-xs text-[#898579]">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-[#898579] sm:mt-0">
            <span className="size-2 rounded-full bg-emerald-500" />
            Your account is active
          </div>
        </section>

      </div>
    </div>
  )
}

export default DashboardPage
