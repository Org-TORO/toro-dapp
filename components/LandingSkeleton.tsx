export default function LandingSkeleton({ className = "h-full w-full rounded-2xl" }: { className?: string }) {
  return <div aria-hidden="true" className={`bg-white/8 motion-safe:animate-pulse ${className}`} />;
}

export function CanIllustration() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/toro-01-can.webp" alt="TORO yellowfin tuna can" fetchPriority="low" decoding="async"
        width={664} height={477} className="h-auto w-auto max-h-[86%] max-w-[90%] object-contain" />
    </div>
  );
}
