import { SiMeta, SiTiktok } from "@icons-pack/react-simple-icons";
import { cn } from "@/lib/utils";
import type { PlatformId } from "@/lib/ads-proposal";

export function PlatformMark({
  platform,
  className,
}: {
  platform: PlatformId;
  className?: string;
}) {
  if (platform === "tiktok") {
    return (
      <SiTiktok
        className={cn("size-4 shrink-0", className)}
        aria-hidden="true"
      />
    );
  }

  return (
    <SiMeta
      className={cn("size-4 shrink-0", className)}
      aria-hidden="true"
    />
  );
}
