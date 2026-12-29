import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, FolderOpen } from "lucide-react";
import PageHero from "@/components/layout/PageHero";
import Reveal from "@/components/ui/Reveal";
import { getPortfolio } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Projects delivered by ELVORA Technologies — websites, mobile applications, custom software and automation solutions.",
};

export default async function PortfolioPage() {
  const projects = await getPortfolio();

  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title="Work we have built."
        description="Websites, applications and custom software delivered for clients. We only publish projects with the owner's permission."
      >
        <Link href="/start-project" className="btn-primary">
          Start a Project
        </Link>
        <Link href="/book-call" className="btn-secondary">
          Book a Call
        </Link>
      </PageHero>

      <section className="container-page py-16">
        {projects.length === 0 ? (
          <Reveal>
            <div className="glass flex flex-col items-center gap-4 px-6 py-20 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent-light">
                <FolderOpen className="h-6 w-6" />
              </span>
              <h2 className="text-xl font-semibold text-white">Portfolio in progress</h2>
              <p className="max-w-md text-sm leading-relaxed text-slate-400">
                We are preparing public case studies of our recent work. In the meantime, tell us
                about your project and we will share relevant examples and references during your
                consultation.
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-3">
                <Link href="/book-call" className="btn-primary">
                  Book a consultation
                </Link>
                <Link href="/contact" className="btn-secondary">
                  Contact us
                </Link>
              </div>
            </div>
          </Reveal>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, i) => (
              <Reveal key={project.id} delay={(i % 3) * 0.06}>
                <article className="glass glass-hover h-full overflow-hidden">
                  {project.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.image_url}
                      alt={project.title}
                      className="h-48 w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-48 w-full items-center justify-center bg-gradient-to-br from-accent/20 to-violetaccent/20">
                      <span className="text-sm font-medium text-white/70">
                        {project.category || "Project"}
                      </span>
                    </div>
                  )}
                  <div className="p-5">
                    {project.category && (
                      <span className="text-xs font-medium uppercase tracking-wider text-accent-light">
                        {project.category}
                      </span>
                    )}
                    <h2 className="mt-2 text-lg font-semibold text-white">{project.title}</h2>
                    {project.summary && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">{project.summary}</p>
                    )}
                    {project.tech_stack?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {project.tech_stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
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
    </>
  );
}
