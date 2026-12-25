import {
  Eye,
  Heart,
  PhoneCall,
  UserCircle,
  UsersThree,
} from "@phosphor-icons/react";
import type { MetricId } from "@/lib/ads-proposal";

const METRIC_ICONS = {
  views: Eye,
  engagement: Heart,
  "profile-visits": UserCircle,
  followers: UsersThree,
  calls: PhoneCall,
} as const;

export function MetricIcon({
  metric,
  className,
  weight = "duotone",
}: {
  metric: MetricId;
  className?: string;
  weight?: "regular" | "duotone" | "fill" | "bold";
}) {
  const Icon = METRIC_ICONS[metric] ?? Eye;
  return <Icon className={className} weight={weight} aria-hidden="true" />;
}
