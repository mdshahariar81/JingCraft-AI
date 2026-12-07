import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

interface WorkspacePlaceholderProps {
  title: string
  description: string
  eyebrow?: string
}

// Temporary workspace screen.
// Replace this component with the dedicated workspace UI as each feature is implemented.
function WorkspacePlaceholder({
  title,
  description,
  eyebrow = 'JINGCRAFT AI WORKSPACE',
}: WorkspacePlaceholderProps) {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-2xl">
        <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7845]">
          <Sparkles size={15} strokeWidth={1.8} />
          {eyebrow}
        </div>

        <h1 className="font-serif text-4xl font-medium tracking-tight text-[#193C67] sm:text-5xl">
          {title}
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-7 text-[#59636A] sm:text-base">
          {description}
        </p>

        <div className="mt-9 rounded-2xl border border-[#E5E0D6] bg-white/70 p-6 sm:p-8">
          <p className="text-sm font-semibold text-[#193C67]">
            This workspace is being prepared.
          </p>
          <p className="mt-2 text-sm leading-6 text-[#747B84]">
            The workspace interface and its features will be introduced in the next development phase.
          </p>

          <Link
            to="/design-studio"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#193C67] transition-colors hover:text-[#66877A]"
          >
            Open 3D Design Studio
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default WorkspacePlaceholder
