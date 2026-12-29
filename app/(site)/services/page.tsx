import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import PageHero from "@/components/layout/PageHero";
import Reveal from "@/components/ui/Reveal";
import ServiceIcon from "@/components/ui/ServiceIcon";
import { getServices } from "@/lib/data/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services",
  description:
    "ELVORA Technologies services: website development, mobile applications, custom software, AI-powered solutions, business automation and e-commerce platforms.",
};

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <PageHero
        eyebrow="Services"
        title="Six ways we can move your idea forward."
        description="Every engagement starts with a conversation about your goals. Pick the service closest to what you need — or tell us what you are trying to build and we will point you in the right direction."
      />

      <section className="container-page py-16">
        <div className="space-y-6">
          {services.map((service, i) => (
            <Reveal key={service.slug} delay={(i % 2) * 0.05}>
              <article className="glass glass-hover grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.1fr_1fr]">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent-light">
                      <ServiceIcon icon={service.icon} className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-xs text-slate-500">{service.number}</span>
                  </div>
                  <h2 className="mt-4 text-2xl font-semibold text-white">{service.title}</h2>
                  <p className="mt-2 text-base text-slate-300">{service.short}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{service.tagline}</p>
                  <Link
                    href={`/services/${service.slug}`}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent-light hover:text-white"
                  >
                    Explore {service.title}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                <ul className="grid content-start gap-2.5 rounded-xl border border-white/5 bg-white/[0.02] p-5">
                  {service.offerings.slice(0, 4).map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-accent/30 bg-accent/10 p-8 text-center">
          <h2 className="text-2xl font-semibold text-white">Not sure which service you need?</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
            Describe the problem you are trying to solve and we will recommend the most practical
            route — even if it is smaller than you expected.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/book-call" className="btn-primary">
              Book a Call
            </Link>
            <Link href="/start-project" className="btn-secondary">
              Start a Project
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
