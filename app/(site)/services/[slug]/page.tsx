import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, CheckCircle2 } from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import ServiceIcon from "@/components/ui/ServiceIcon";
import SectionHeading from "@/components/ui/SectionHeading";
import { SERVICES } from "@/lib/data/services";
import { getService } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return { title: "Service not found" };
  return {
    title: service.title,
    description: service.short,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) notFound();

  const others = SERVICES.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <>
      <section className="border-b border-white/5">
        <div className="container-page py-16 sm:py-20">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <Link href="/services" className="hover:text-slate-300">
              Services
            </Link>
            <span>/</span>
            <span className="text-slate-300">{service.title}</span>
          </div>

          <div className="mt-8 flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent-light">
              <ServiceIcon icon={service.icon} className="h-6 w-6" />
            </span>
            <div>
              <span className="font-mono text-xs text-slate-500">{service.number}</span>
              <h1 className="mt-1 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                {service.title}
              </h1>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-lg text-slate-300">{service.short}</p>
          <p className="mt-2 max-w-2xl text-base text-slate-400">{service.tagline}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/start-project" className="btn-primary">
              Start a Project
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/book-call" className="btn-secondary">
              Book a Call
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <Reveal>
            <SectionHeading eyebrow="Overview" title={`About ${service.title.toLowerCase()}`} />
            <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-400">
              {service.overview.map((para) => (
                <p key={para.slice(0, 40)}>{para}</p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="glass p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
                Technology we use
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {service.tech.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-white/5 bg-navy-900/30">
        <div className="container-page py-16">
          <SectionHeading eyebrow="What we offer" title="What we offer" />
          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {service.offerings.map((item, i) => (
              <Reveal key={item} delay={(i % 2) * 0.04}>
                <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-slate-200">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
                  {item}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <SectionHeading eyebrow="Benefits" title="Why it matters" />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {service.benefits.map((benefit, i) => (
            <Reveal key={benefit.title} delay={(i % 4) * 0.05}>
              <div className="glass h-full p-6">
                <CheckCircle2 className="h-5 w-5 text-accent-light" />
                <h3 className="mt-4 font-semibold text-white">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{benefit.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-white/5 bg-navy-900/30">
        <div className="container-page py-16">
          <SectionHeading eyebrow="Process" title="Development process" />
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {service.process.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.05}>
                <li className="glass h-full p-5">
                  <span className="font-mono text-sm text-accent-light">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.description}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/20 via-navy-800 to-violetaccent/20 p-8 text-center sm:p-12">
          <h2 className="text-2xl font-semibold text-white sm:text-3xl">
            Ready to start your {service.title.toLowerCase()} project?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
            Share a few details and we will get back to you with next steps, a rough timeline and
            any questions we have.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/start-project" className="btn-primary">
              Start a Project
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/book-call" className="btn-secondary">
              Book a Call
            </Link>
          </div>
        </div>

        <div className="mt-14">
          <h2 className="text-lg font-semibold text-white">Other services</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {others.map((other) => (
              <Link key={other.slug} href={`/services/${other.slug}`} className="group">
                <div className="glass glass-hover flex h-full items-center gap-3 p-4">
                  <ServiceIcon icon={other.icon} className="h-5 w-5 text-accent-light" />
                  <span className="text-sm font-medium text-white">{other.title}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
