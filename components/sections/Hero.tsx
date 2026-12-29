"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, Code, Layers, Smartphone, Sparkles, Workflow } from "lucide-react";

const CAPABILITIES = [
  { icon: Code, label: "Websites" },
  { icon: Smartphone, label: "Mobile apps" },
  { icon: Layers, label: "Custom software" },
  { icon: Sparkles, label: "AI solutions" },
  { icon: Workflow, label: "Automation" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />
      <div className="container-page grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="eyebrow"
          >
            Software development &amp; digital solutions
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
          >
            Turning Ideas Into{" "}
            <span className="bg-gradient-to-r from-accent-light to-violetaccent bg-clip-text text-transparent">
              Digital Reality.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-slate-400"
          >
            ELVORA Technologies builds intelligent digital experiences, powerful software and
            innovative solutions that help businesses move forward.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Link href="/services" className="btn-primary px-6 py-3.5">
              Explore Our Services
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/start-project" className="btn-secondary px-6 py-3.5">
              Start a Project
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500"
          >
            <Link href="/book-call" className="inline-flex items-center gap-2 text-accent-light hover:text-white">
              <CalendarDays className="h-4 w-4" />
              Book a free consultation
            </Link>
            <span>Free 30-minute call · No obligation</span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-8 -z-10 rounded-full bg-accent/20 blur-3xl"
          />
          <div className="glass p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-widest text-slate-400">
                What we build
              </span>
              <span className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className="h-2 w-2 rounded-full bg-violetaccent" />
                <span className="h-2 w-2 rounded-full bg-white/30" />
              </span>
            </div>

            <ul className="mt-6 space-y-3">
              {CAPABILITIES.map((item, i) => (
                <motion.li
                  key={item.label}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.35 + i * 0.08 }}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 text-accent-light">
                    <item.icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="text-sm font-medium text-slate-200">{item.label}</span>
                </motion.li>
              ))}
            </ul>

            <div className="mt-6 rounded-xl border border-accent/25 bg-accent/10 px-4 py-3 text-sm text-accent-light">
              From a first landing page to a full custom platform — built on modern, reliable technology.
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
