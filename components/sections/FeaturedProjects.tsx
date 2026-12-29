import Link from "next/link";
import { ArrowRight, ExternalLink, FolderOpen } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import type { PortfolioItem } from "@/types";

export default function FeaturedProjects({ projects }: { projects: PortfolioItem[] }) {
  return (
    <section className="container-page py-20">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Portfolio"
          title="Featured projects"
          description="A selection of work we have delivered. Every project is listed with the owner's permission."
        />
        <Link
          href="/portfolio"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-accent-light hover:text-white"
        >
          View portfolio
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {projects.length === 0 ? (
        <Reveal>
          <div className="glass mt-12 flex flex-col items-center gap-4 px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-accent-light">
              <FolderOpen className="h-5 w-5" />
            </span>
            <h3 className="text-lg font-semibold text-white">Portfolio in progress</h3>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              We are preparing public case studies of our recent work. Tell us about your project
              and we will share relevant examples and references during your consultation.
            </p>
            <Link href="/book-call" className="btn-secondary mt-2">
              Book a consultation
            </Link>
          </div>
        </Reveal>
      ) : (
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 3).map((project, i) => (
            <Reveal key={project.id} delay={(i % 3) * 0.06}>
              <article className="glass glass-hover h-full overflow-hidden">
                {project.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={project.image_url}
                    alt={project.title}
                    className="h-44 w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-accent/20 to-violetaccent/20">
                    <span className="text-sm font-medium text-white/70">{project.category || "Project"}</span>
                  </div>
                )}
                <div className="p-5">
                  {project.category && (
                    <span className="text-xs font-medium uppercase tracking-wider text-accent-light">
                      {project.category}
                    </span>
                  )}
                  <h3 className="mt-2 font-semibold text-white">{project.title}</h3>
                  {project.summary && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{project.summary}</p>
                  )}
                  {project.project_url && (
                    <a
                      href={project.project_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent-light hover:text-white"
                    >
                      Visit project
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
