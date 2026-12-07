import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FolderHeart,
  MessageCircle,
  Palette,
  ScanSearch,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

// Main workspace destinations.
const workspaces = [
  {
    title: 'Ceramic AI Assistant',
    description:
      'Discover Chinese ceramic knowledge, explore cultural meanings and develop creative ideas through conversation.',
    eyebrow: 'KNOWLEDGE & CONVERSATION',
    path: '/design-studio/assistant',
    icon: MessageCircle,
    theme: 'blue',
    action: 'Start a conversation',
  },
  {
    title: '3D Design Studio',
    description:
      'Create your own ceramic artwork. Explore traditional patterns, experiment with colours and customize 3D vessels.',
    eyebrow: 'CREATIVE WORKSPACE',
    path: '/design-studio',
    icon: Palette,
    theme: 'jade',
    action: 'Start designing',
  },
  {
    title: 'AI Image Analysis',
    description:
      'Upload a ceramic image to explore its patterns, visual characteristics and potential design inspirations.',
    eyebrow: 'VISUAL INTELLIGENCE',
    path: '/design-studio/analysis',
    icon: ScanSearch,
    theme: 'gold',
    action: 'Analyze an image',
  },
  {
    title: 'Ceramic Heritage',
    description:
      'Explore Chinese porcelain traditions, historical craftsmanship and the cultural stories behind ceramic art.',
    eyebrow: 'CULTURE & HERITAGE',
    path: '/design-studio/heritage',
    icon: BookOpen,
    theme: 'rose',
    action: 'Explore heritage',
  },
]

const themeStyles = {
  blue: {
    icon: 'bg-[#E9EFF5] text-[#193C67]',
    hover: 'hover:border-[#A8BBD0]',
  },
  jade: {
    icon: 'bg-[#EAF0EB] text-[#557A69]',
    hover: 'hover:border-[#A7BDAE]',
  },
  gold: {
    icon: 'bg-[#F3EEDF] text-[#927443]',
    hover: 'hover:border-[#D4C29A]',
  },
  rose: {
    icon: 'bg-[#F1EAF0] text-[#80617A]',
    hover: 'hover:border-[#CBB8C7]',
  },
}

function OverviewPage() {
  const { user } = useAuth()

  const fullName = user?.name?.trim() || 'Creator'

  return (
    <div className="overview-page min-h-full bg-[#F7F4EC]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-9 sm:px-8 sm:py-12 lg:px-12">

        {/* Personalized welcome section */}
        <section className="relative overflow-hidden rounded-[28px] border border-[#E5DFD2] bg-[#FCFAF5] px-6 py-9 sm:px-10 sm:py-12 lg:px-14">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-[#B69A62]/15" />
          <div className="pointer-events-none absolute -right-5 -top-12 h-52 w-52 rounded-full border border-[#B69A62]/20" />

          <div className="relative max-w-[960px]">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E5DFD2] bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#927443]">
              <Palette size={14} strokeWidth={1.8} />
              Your creative space
            </div>

            <h1 className="overview-hero-title max-w-[920px] font-serif font-medium tracking-tight text-[#193C67]">
              Welcome back, {fullName}.
              <span className="mt-1 block text-[#66877A]">
                What will you create today?
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-[15px] leading-7 text-[#46515D] sm:text-base sm:leading-8">
              Explore the beauty of Chinese ceramic art. Learn its stories,
              discover traditional patterns and bring your own creative
              ideas to life.
            </p>

            <Link
              to="/design-studio"
              className="overview-primary-link mt-7 inline-flex items-center gap-2 rounded-full bg-[#193C67] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#193C67]/10 transition-all hover:-translate-y-0.5 hover:bg-[#244E68] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66877A] focus-visible:ring-offset-2"
            >
              Explore Design Studio
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* Main workspace destinations */}
        <section className="overview-workspace-section mt-14 sm:mt-16">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A7845]">
                Explore your possibilities
              </p>
              <h2 className="mt-2 font-serif text-[27px] font-medium leading-tight text-[#193C67] sm:text-3xl">
                Choose your workspace
              </h2>
            </div>

            <p className="overview-secondary max-w-md text-[14px] leading-7 text-[#59636A]">
              Each space is designed around a different part of your ceramic
              creative journey.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {workspaces.map((workspace) => {
              const Icon = workspace.icon
              const theme =
                themeStyles[workspace.theme as keyof typeof themeStyles]

              return (
                <Link
                  key={workspace.path}
                  to={workspace.path}
                  className={`overview-workspace-card group flex min-h-[270px] flex-col rounded-2xl border border-[#E5E0D6] bg-[#FCFAF5] p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#202A35]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#66877A] sm:p-6 ${theme.hover}`}
                >
                  <div className="flex items-start justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${theme.icon}`}>
                      <Icon size={23} strokeWidth={1.7} />
                    </div>

                    <ArrowUpRight
                      size={19}
                      className="text-[#A19A8D] transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#193C67]"
                    />
                  </div>

                  <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#9A7845]">
                    {workspace.eyebrow}
                  </p>

                  <h3 className="mt-2 font-serif text-[21px] font-medium leading-snug text-[#193C67]">
                    {workspace.title}
                  </h3>

                  <p className="overview-card-description mt-3 flex-1 text-[14px] leading-7 text-[#535F68]">
                    {workspace.description}
                  </p>

                  <div className="overview-card-action mt-5 flex items-center gap-2 text-[13px] font-semibold text-[#365F50]">
                    {workspace.action}
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Personal collection shortcut */}
        <section className="mt-10 rounded-2xl border border-[#E5E0D6] bg-[#FCFAF5] p-5 sm:mt-12 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-7">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF0EB] text-[#557A69]">
              <FolderHeart size={21} strokeWidth={1.8} />
            </div>

            <div>
              <h3 className="font-serif text-xl font-medium text-[#193C67]">
                Your personal collection
              </h3>
              <p className="overview-secondary mt-1 text-sm leading-6 text-[#747B84]">
                Revisit your saved ceramic creations and continue your work.
              </p>
            </div>
          </div>

          <Link
            to="/design-studio/my-designs"
            className="overview-collection-link mt-5 inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#526F66] transition-colors hover:text-[#193C67] sm:mt-0"
          >
            View my designs
            <ArrowRight size={16} />
          </Link>
        </section>

        {/* Closing brand statement */}
        <footer className="mt-10 border-t border-[#E5E0D6] pt-6 text-center">
          <p className="overview-footer font-serif text-sm italic text-[#8B8B80]">
            Preserving tradition. Inspiring creativity.
          </p>
        </footer>
      </div>
    </div>
  )
}

export default OverviewPage
