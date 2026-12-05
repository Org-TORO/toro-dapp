export default function LandingSkeleton({ className = "h-full w-full rounded-2xl" }: { className?: string }) {
  return <div aria-hidden="true" className={`bg-white/8 motion-safe:animate-pulse ${className}`} />;
}

export function CanIllustration() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/tuna_on_can.png" alt="TORO tuna illustration" loading="lazy" decoding="async"
        className="max-h-full max-w-full object-contain" />
    </div>
  );
}
