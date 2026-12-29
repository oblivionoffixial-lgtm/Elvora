import { Globe, Layers, ShoppingCart, Smartphone, Sparkles, Workflow } from "lucide-react";
import type { ServiceIconKey } from "@/lib/data/services";

const ICONS = {
  globe: Globe,
  smartphone: Smartphone,
  layers: Layers,
  sparkles: Sparkles,
  workflow: Workflow,
  cart: ShoppingCart,
} as const;

export default function ServiceIcon({ icon, className }: { icon: ServiceIconKey; className?: string }) {
  const Icon = ICONS[icon] ?? Layers;
  return <Icon className={className} aria-hidden="true" />;
}
