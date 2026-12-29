import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import ServiceIcon from "@/components/ui/ServiceIcon";
import Reveal from "@/components/ui/Reveal";
import type { ServiceDefinition } from "@/lib/data/services";

export default function ServicesOverview({ services }: { services: ServiceDefinition[] }) {
  return (
    <section className="container-page py-20">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading
          eyebrow="Services"
          title="What we can build for you"
          description="Six core services covering the full journey from a simple website to a custom software platform."
        />
        <Link
          href="/services"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-accent-light hover:text-white"
        >
          View all services
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, i) => (
          <Reveal key={service.slug} delay={(i % 3) * 0.06}>
            <Link href={`/services/${service.slug}`} className="group block h-full">
              <div className="glass glass-hover flex h-full flex-col p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent-light transition-colors group-hover:bg-accent group-hover:text-white">
                    <ServiceIcon icon={service.icon} className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-slate-500">{service.number}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{service.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{service.short}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent-light">
                  Learn more
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
