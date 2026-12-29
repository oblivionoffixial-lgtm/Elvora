import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/layout/Logo";
import { NAV_LINKS, SITE } from "@/lib/constants";
import { SERVICES } from "@/lib/data/services";
import { getSiteSettings } from "@/lib/data/settings";

export default async function Footer() {
  const settings = await getSiteSettings();

  return (
    <footer className="mt-24 border-t border-white/10 bg-navy-900/40">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-slate-400">{SITE.description}</p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Company</h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/start-project" className="transition-colors hover:text-white">
                Start a Project
              </Link>
            </li>
            <li>
              <Link href="/book-call" className="transition-colors hover:text-white">
                Book a Call
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Services</h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            {SERVICES.map((service) => (
              <li key={service.slug}>
                <Link href={`/services/${service.slug}`} className="transition-colors hover:text-white">
                  {service.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Get in touch</h3>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
              <a href={`mailto:${settings.company_email}`} className="hover:text-white">
                {settings.company_email}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
              <a href={`tel:${settings.company_phone.replace(/\s+/g, "")}`} className="hover:text-white">
                {settings.company_phone}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-light" />
              <span>{settings.company_address}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-slate-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-300">
              Terms &amp; Conditions
            </Link>
            <span className="font-mono">v{SITE.version} · {SITE.buildDate}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
