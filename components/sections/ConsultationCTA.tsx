import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

export default function ConsultationCTA() {
  return (
    <section className="container-page py-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-accent/20 via-navy-800 to-violetaccent/20 px-6 py-14 text-center sm:px-12">
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Have an idea? Let’s talk about it.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-300">
            Book a free consultation or send us your project details. We will reply with next steps,
            a rough timeline and any questions we have.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/book-call" className="btn-primary px-6 py-3.5">
              <CalendarDays className="h-4 w-4" />
              Book a Call
            </Link>
            <Link href="/start-project" className="btn-secondary px-6 py-3.5">
              Start a Project
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
