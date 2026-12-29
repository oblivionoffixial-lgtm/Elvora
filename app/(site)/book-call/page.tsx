import type { Metadata } from "next";
import { CalendarCheck, Clock, MessageSquare, Video } from "lucide-react";
import PageHero from "@/components/layout/PageHero";
import BookingWizard from "@/components/booking/BookingWizard";
import { COMPANY_TIMEZONE } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Book a Call",
  description:
    "Book a free 30-minute consultation with ELVORA Technologies. Choose a date and time that works for you.",
};

const EXPECT = [
  {
    icon: Clock,
    title: "30-minute call",
    description: "A focused conversation about your idea, goals and what success looks like.",
  },
  {
    icon: MessageSquare,
    title: "Honest advice",
    description: "We will tell you what is realistic, what it might cost and whether we are the right fit.",
  },
  {
    icon: Video,
    title: "Your preferred method",
    description: "Meet over Google Meet, a phone call or WhatsApp — whatever is easiest for you.",
  },
  {
    icon: CalendarCheck,
    title: "Flexible rescheduling",
    description: "Plans change. Cancel or reschedule using your booking reference at any time.",
  },
];

export default function BookCallPage() {
  return (
    <>
      <PageHero
        eyebrow="Book a Call"
        title="Let’s talk about your project."
        description={`Pick a convenient date and time for a free consultation. All slots are shown in ${COMPANY_TIMEZONE}.`}
      />

      <section className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
          <BookingWizard />

          <aside className="space-y-4">
            <h2 className="text-lg font-semibold text-white">What to expect</h2>
            {EXPECT.map((item) => (
              <div key={item.title} className="glass p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-light">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-medium text-white">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </aside>
        </div>
      </section>
    </>
  );
}
