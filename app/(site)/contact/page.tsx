import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import PageHero from "@/components/layout/PageHero";
import ContactForm from "@/components/forms/ContactForm";
import { getSiteSettings } from "@/lib/data/settings";
import { COMPANY_TIMEZONE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with ELVORA Technologies — email, phone or send us a message and we will reply.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const cards = [
    {
      icon: Mail,
      label: "Email",
      value: settings.company_email,
      href: `mailto:${settings.company_email}`,
    },
    {
      icon: Phone,
      label: "Phone",
      value: settings.company_phone,
      href: `tel:${settings.company_phone.replace(/\s+/g, "")}`,
    },
    ...(settings.whatsapp_number
      ? [
          {
            icon: MessageCircle,
            label: "WhatsApp",
            value: settings.whatsapp_number,
            href: `https://wa.me/${settings.whatsapp_number.replace(/[^\d]/g, "")}`,
          },
        ]
      : []),
    {
      icon: MapPin,
      label: "Location",
      value: settings.company_address,
      href: null,
    },
    {
      icon: Clock,
      label: "Working hours",
      value: `Consultations: 5:00 PM – 7:30 PM (${COMPANY_TIMEZONE})`,
      href: null,
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Let’s start a conversation."
        description="Have a question about a service, a timeline or a budget? Send us a message or reach out directly — we usually reply by email."
      />

      <section className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            {cards.map((card) => (
              <div key={card.label} className="glass flex items-start gap-4 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent-light">
                  <card.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wider text-slate-500">{card.label}</p>
                  {card.href ? (
                    <a
                      href={card.href}
                      target={card.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="mt-0.5 block break-words text-sm font-medium text-white hover:text-accent-light"
                    >
                      {card.value}
                    </a>
                  ) : (
                    <p className="mt-0.5 break-words text-sm font-medium text-white">{card.value}</p>
                  )}
                </div>
              </div>
            ))}

            <div className="rounded-2xl border border-accent/30 bg-accent/10 p-5">
              <div className="flex items-start gap-3">
                <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-accent-light" />
                <div>
                  <p className="text-sm font-medium text-white">Prefer to talk?</p>
                  <p className="mt-1 text-sm text-slate-300">
                    Book a free 30-minute consultation and pick a slot that works for you.
                  </p>
                  <Link
                    href="/book-call"
                    className="mt-3 inline-flex text-sm font-medium text-accent-light hover:text-white"
                  >
                    Book a Call →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-5 text-xl font-semibold text-white">Send us a message</h2>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
