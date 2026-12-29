import Link from "next/link";

export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="ELVORA Technologies home">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-violetaccent text-sm font-bold text-white shadow-glow">
        E
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-base font-semibold tracking-[0.18em] text-white">ELVORA</span>
        <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.28em] text-slate-400">
          Technologies
        </span>
      </span>
    </Link>
  );
}
